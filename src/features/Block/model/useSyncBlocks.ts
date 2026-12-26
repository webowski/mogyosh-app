import { useEffect, useRef } from 'react'
import { AppState } from 'react-native'

import { supabaseClient } from '@/shared/api/supabaseClient'
import { BlockEntity } from '@/shared/domain/block'
import { BlockId, TaskId } from '@/shared/domain/ids'
import {
	BlockOperation,
	BlockOperationUpdate,
	selectPendingOperations,
	useBlockStore
} from './block.store'
import {
	decodeBlockSettingsFromHex,
	encodeBlockSettingsToHex
} from './blockSettingsCodec'

const SYNC_DEBOUNCE_MS = 400

let isFlushInProgress = false

const isUuid = (value: string) =>
	/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
		value
	)

// ---------------------------------------------------------------------------
// API calls per operation type
// ---------------------------------------------------------------------------

const syncCreate = async (block: BlockEntity, tempId: BlockId) => {
	const insertPayload: Record<string, unknown> = {
		task_id: block.task_id,
		parent_id: block.parent_id ?? null,
		type: block.type,
		text_content: block.text_content,
		checkable: block.checkable ?? false,
		journaled: block.journaled ?? false,
		in_stats: block.in_stats ?? false,
		settings: encodeBlockSettingsToHex(block.type, block.settings ?? {}),
		sort_order: block.sort_order
	}

	// Client UUID → idempotent create. Legacy optimistic-* → server generates id.
	if (isUuid(tempId)) {
		insertPayload.id = tempId
	}

	const { data, error } = await supabaseClient
		.from('blocks')
		.insert(insertPayload)
		.select()
		.single()

	// Retry after restart: row may already exist with the same client id
	if (error) {
		const isDuplicate =
			error.code === '23505' ||
			error.message?.toLowerCase().includes('duplicate')

		if (!isDuplicate || !isUuid(tempId)) throw error

		const { data: existing, error: fetchError } = await supabaseClient
			.from('blocks')
			.select()
			.eq('id', tempId)
			.single()

		if (fetchError) throw fetchError

		const { blocksByTask } = useBlockStore.getState()
		const taskBlocks = blocksByTask[block.task_id] ?? []
		const currentBlock = taskBlocks.find((item) => item.id === tempId)
		const currentInfo = currentBlock?.text_content ?? block.text_content

		useBlockStore.getState().replaceOptimisticBlock(tempId, block.task_id, {
			...existing,
			checkable: existing.checkable ?? false,
			journaled: existing.journaled ?? false,
			in_stats: existing.in_stats ?? false,
			settings: decodeBlockSettingsFromHex(existing.type, existing.settings),
			text_content: currentInfo
		})
		return existing
	}

	const { blocksByTask } = useBlockStore.getState()
	const taskBlocks = blocksByTask[block.task_id] ?? []
	const currentBlock = taskBlocks.find((item) => item.id === tempId)
	const currentInfo = currentBlock?.text_content ?? block.text_content

	useBlockStore.getState().replaceOptimisticBlock(tempId, block.task_id, {
		...data,
		checkable: data.checkable ?? false,
		journaled: data.journaled ?? false,
		in_stats: data.in_stats ?? false,
		settings: decodeBlockSettingsFromHex(data.type, data.settings),
		text_content: currentInfo
	})

	if (currentInfo !== block.text_content) {
		useBlockStore.getState().enqueueOperation({
			type: 'update',
			id: data.id,
			taskId: block.task_id,
			patch: { text_content: currentInfo }
		})
	}

	return data
}

const syncUpdate = async (
	id: BlockId,
	taskId: TaskId,
	patch: BlockOperationUpdate['patch']
) => {
	const dbPatch: Record<string, unknown> = {}

	if (patch.text_content !== undefined) {
		dbPatch.text_content = patch.text_content
	}
	if (patch.type !== undefined) {
		dbPatch.type = patch.type
	}
	if (patch.sort_order !== undefined) {
		dbPatch.sort_order = patch.sort_order
	}
	if (patch.parent_id !== undefined) {
		dbPatch.parent_id = patch.parent_id
	}
	if (patch.checkable !== undefined) {
		dbPatch.checkable = patch.checkable
	}
	if (patch.journaled !== undefined) {
		dbPatch.journaled = patch.journaled
	}
	if (patch.in_stats !== undefined) {
		dbPatch.in_stats = patch.in_stats
	}
	if (patch.settings !== undefined) {
		const blockType =
			useBlockStore
				.getState()
				.blocksByTask[taskId]?.find((block) => block.id === id)?.type ??
			patch.type ??
			'p'

		dbPatch.settings = encodeBlockSettingsToHex(blockType, patch.settings)
	}

	const { error } = await supabaseClient
		.from('blocks')
		.update(dbPatch)
		.eq('id', id)

	if (error) throw error
}

const syncDelete = async (id: BlockId) => {
	const { error } = await supabaseClient.from('blocks').delete().eq('id', id)
	if (error) throw error
}

// Postgres error class 22 = data exception (e.g. invalid uuid): retrying can never help
const PERMANENT_ERROR_CODE_PREFIX = '22'

const isPermanentError = (error: unknown) => {
	const code = (error as { code?: string } | null)?.code
	return (
		typeof code === 'string' && code.startsWith(PERMANENT_ERROR_CODE_PREFIX)
	)
}

// ---------------------------------------------------------------------------
// Flush queue
// ---------------------------------------------------------------------------

const flushQueue = async () => {
	if (isFlushInProgress) return
	isFlushInProgress = true

	try {
		const { pendingOperations, dequeueOperations } = useBlockStore.getState()
		if (pendingOperations.length === 0) return

		const operations = [...pendingOperations]

		const invalidOperations = operations.filter(
			(operation) =>
				(operation.type === 'update' && !operation.patch) ||
				(operation.type !== 'create' &&
					operation.id?.toString().startsWith('optimistic-'))
		)
		if (invalidOperations.length > 0) {
			dequeueOperations(invalidOperations)
		}

		const validOperations = operations.filter(
			(operation) => !invalidOperations.includes(operation)
		)
		if (validOperations.length === 0) return

		const successfulOperations: BlockOperation[] = []

		for (const operation of validOperations) {
			try {
				if (operation.type === 'create') {
					await syncCreate(operation.block, operation.tempId)
				} else if (operation.type === 'update') {
					await syncUpdate(operation.id, operation.taskId, operation.patch)
				} else if (operation.type === 'delete') {
					await syncDelete(operation.id)
				}
				successfulOperations.push(operation)
			} catch (error) {
				console.error(
					`[SyncBlocks] Failed to sync operation:`,
					operation.type,
					error
				)

				// A permanent error never succeeds on retry, so drop the operation from the queue
				if (isPermanentError(error)) {
					successfulOperations.push(operation)
				}
				// Leave transient failed operations in queue to retry
			}
		}

		if (successfulOperations.length > 0) {
			dequeueOperations(successfulOperations)
		}
	} finally {
		isFlushInProgress = false
	}
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export const useSyncBlocks = () => {
	const pendingOperations = useBlockStore(selectPendingOperations)
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	const scheduleFlush = () => {
		if (timerRef.current) clearTimeout(timerRef.current)

		timerRef.current = setTimeout(() => {
			void flushQueue()
		}, SYNC_DEBOUNCE_MS)
	}

	// Flush when queue changes
	useEffect(() => {
		if (pendingOperations.length > 0) {
			scheduleFlush()
		}
	}, [pendingOperations])

	// Flush immediately when app goes to background
	useEffect(() => {
		const subscription = AppState.addEventListener('change', (nextState) => {
			if (nextState === 'background' || nextState === 'inactive') {
				if (timerRef.current) clearTimeout(timerRef.current)
				void flushQueue()
			}
		})

		return () => {
			subscription.remove()
			if (timerRef.current) clearTimeout(timerRef.current)
		}
	}, [])
}
