import { generateKeyBetween } from 'fractional-indexing'

import {
	deleteBlockDayState,
	deleteBlockPersistentState,
	setBlockDayState,
	setBlockPersistentState
} from '@/features/BlockState/repository/blockState.api'
import { supabaseClient } from '@/shared/api/supabaseClient'
import type {
	BlockCreatePayload,
	BlockEntity,
	BlockRow,
	BlockType
} from '@/shared/domain/block'
import { BlockId, TaskId } from '@/shared/domain/ids'
import { decodeBlockSettingsFromHex } from '../model/blockSettingsCodec'

const SUBITEMS_SELECT = `
	*,
	block_states (
		block_id,
		month,
		encoding,
		state,
		created_at,
		updated_at
	)
`

const makeBlockObject = (blockRow: BlockRow): BlockEntity => ({
	id: blockRow.id,
	task_id: blockRow.task_id,
	parent_id: blockRow.parent_id,
	type: blockRow.type,
	text_content: blockRow.text_content,
	checkable: blockRow.checkable,
	journaled: blockRow.journaled,
	in_stats: blockRow.in_stats,
	settings: decodeBlockSettingsFromHex(blockRow.type, blockRow.settings),
	states: blockRow.block_states ?? [],
	priority: blockRow.priority,
	sort_order: blockRow.sort_order,
	created_at: blockRow.created_at,
	updated_at: blockRow.updated_at
})

/**
 * Get blocks for a specific task
 * @param taskId - Parent task ID
 */
const getBlocks = async (taskId: TaskId): Promise<BlockEntity[]> => {
	try {
		const { data, error } = await supabaseClient
			.from('blocks')
			.select(SUBITEMS_SELECT)
			.eq('task_id', taskId)
			.order('sort_order', { ascending: true })

		if (error) {
			console.error('Error fetching blocks:', error)
			throw error
		}

		const blocks = (data ?? []).map(makeBlockObject)
		return blocks
	} catch (error) {
		console.error('getBlocks caught error:', error)
		throw error
	}
}

const getCheckableBlocks = async (taskId: TaskId): Promise<BlockEntity[]> => {
	try {
		const { data, error } = await supabaseClient
			.from('blocks')
			.select(SUBITEMS_SELECT)
			.eq('task_id', taskId)
			.eq('checkable', true)
			.order('sort_order', { ascending: true })

		if (error) {
			console.error('Error fetching checkable blocks:', error)
			throw error
		}

		return (data ?? []).map(makeBlockObject)
	} catch (error) {
		console.error('getCheckableBlocks caught error:', error)
		throw error
	}
}

const getStatsBlocks = async (taskId: TaskId): Promise<BlockEntity[]> => {
	const { data, error } = await supabaseClient
		.from('blocks')
		.select(SUBITEMS_SELECT)
		.eq('task_id', taskId)
		.eq('in_stats', true)
		.order('sort_order', { ascending: true })

	if (error) throw error

	return (data ?? []).map(makeBlockObject)
}

type SetBlockCompletedParams = {
	blockId: BlockId
	blockType: BlockType
	date: Date
	state: unknown
}

/**
 * Toggles a checkbox block's completion for a specific calendar day
 */
const setBlockCompleted = async ({
	blockId,
	blockType,
	date,
	state
}: SetBlockCompletedParams): Promise<BlockEntity> => {
	await setBlockDayState({ blockId, blockType, date, state })

	const { data, error } = await supabaseClient
		.from('blocks')
		.select(SUBITEMS_SELECT)
		.eq('id', blockId)
		.single()

	if (error) throw error
	return makeBlockObject(data)
}

const createBlock = async (
	payload: BlockCreatePayload
): Promise<BlockEntity> => {
	const { data, error } = await supabaseClient
		.from('blocks')
		.insert({
			text_content: payload.text_content,
			task_id: payload.task_id ?? null,
			parent_id: payload.parent_id ?? null,
			type: payload.type ?? 'p',
			sort_order: payload.sort_order ?? generateKeyBetween(null, null)
		})
		.select()
		.single()

	if (error) throw error
	return data
}

const deleteBlock = async (blockId: BlockId): Promise<void> => {
	const { error } = await supabaseClient
		.from('blocks')
		.delete()
		.eq('id', blockId)

	if (error) throw error
}

type SetBlockPersistentCompletedParams = {
	blockId: BlockId
	blockType: BlockType
	state: unknown
}

const setBlockPersistentCompleted = async ({
	blockId,
	blockType,
	state
}: SetBlockPersistentCompletedParams): Promise<BlockEntity> => {
	await setBlockPersistentState({ blockId, blockType, state })

	const { data, error } = await supabaseClient
		.from('blocks')
		.select(SUBITEMS_SELECT)
		.eq('id', blockId)
		.single()

	if (error) throw error
	return makeBlockObject(data)
}

type ClearBlockDayStateParams = {
	blockId: BlockId
	date: Date
}

/**
 * Removes a journaled counter's logged value for a day entirely — used when
 * unchecking, instead of writing completed: false (there should be no
 * value logged for that day at all)
 */
const clearBlockDayState = async ({
	blockId,
	date
}: ClearBlockDayStateParams): Promise<BlockEntity> => {
	await deleteBlockDayState({ blockId, date })

	const { data, error } = await supabaseClient
		.from('blocks')
		.select(SUBITEMS_SELECT)
		.eq('id', blockId)
		.single()

	if (error) throw error
	return makeBlockObject(data)
}

type ClearBlockPersistentStateParams = {
	blockId: BlockId
}

/**
 * Clears a non-journaled block's persistent state entirely (month = NULL row
 * payload -> empty), used when resetting a timer instead of leaving a stale
 * duration value behind
 */
const clearBlockPersistentState = async ({
	blockId
}: ClearBlockPersistentStateParams): Promise<BlockEntity> => {
	await deleteBlockPersistentState({ blockId })

	const { data, error } = await supabaseClient
		.from('blocks')
		.select(SUBITEMS_SELECT)
		.eq('id', blockId)
		.single()

	if (error) throw error
	return makeBlockObject(data)
}

export const blockAPI = {
	createBlock,
	deleteBlock,
	getBlocks,
	getCheckableBlocks,
	getStatsBlocks,
	setBlockCompleted,
	setBlockPersistentCompleted,
	clearBlockDayState,
	clearBlockPersistentState
}
