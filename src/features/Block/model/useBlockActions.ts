import { useTranslation } from 'react-i18next'
import { Alert, Platform } from 'react-native'
import type { EnrichedMarkdownTextInputInstance } from 'react-native-enriched-markdown'
import { useShallow } from 'zustand/react/shallow'

import { deleteAllBlockStates } from '@/features/BlockState/repository/blockState.api'
import type { BlockType } from '@/shared/domain/block'
import type { BlockId, TaskId } from '@/shared/domain/ids'
import { useEditorToolbarStore } from '@/shared/model/editorToolbar.store'
import { selectBlocks, useBlockStore } from './block.store'
import { useCreateBlock } from './useCreateBlock'
import { useMoveBlock } from './useMoveBlock'
import { useRemoveBlock } from './useRemoveBlock'
import { useUpdateBlock } from './useUpdateBlock'

type UseBlockActionsOptions = {
	shouldRestoreFocus?: boolean
	// Keeps the keyboard open while the block input is being remounted
	holdFocus?: () => void
}

export function useBlockActions({
	shouldRestoreFocus = true,
	holdFocus
}: UseBlockActionsOptions = {}) {
	const { t } = useTranslation()
	const activeItemId = useEditorToolbarStore((state) => state.activeItemId)
	const focusedBlockId = useEditorToolbarStore((state) => state.focusedBlockId)
	const inputRefs = useEditorToolbarStore((state) => state.inputRefs)
	const pendingFocusId = useEditorToolbarStore((state) => state.pendingFocusId)
	const pendingCaretToEnd = useEditorToolbarStore(
		(state) => state.pendingCaretToEnd
	)
	const undoStack = useEditorToolbarStore((state) => state.undoStack)
	const pushUndoAction = useEditorToolbarStore((state) => state.pushUndoAction)
	const popUndoAction = useEditorToolbarStore((state) => state.popUndoAction)

	const taskBlocks = useBlockStore(
		useShallow(selectBlocks(activeItemId as TaskId))
	)

	const focusedBlock = taskBlocks.find((block) => block.id === focusedBlockId)
	const siblings = focusedBlock
		? taskBlocks.filter(
				(block) =>
					(block.parent_id ?? null) === (focusedBlock.parent_id ?? null)
			)
		: []
	const siblingIndex = siblings.findIndex(
		(block) => block.id === focusedBlockId
	)
	const canMoveUp = siblingIndex > 0
	const canMoveDown = siblingIndex >= 0 && siblingIndex < siblings.length - 1

	const moveBlock = useMoveBlock()
	const removeBlock = useRemoveBlock()
	const createBlock = useCreateBlock()
	const updateBlock = useUpdateBlock()

	const focusBlock = (id: BlockId) => {
		const ref = inputRefs.get(id)?.current
		if (!ref) return
		if (Platform.OS === 'web') {
			const element = ref as HTMLDivElement
			element.focus()
			const range = document.createRange()
			const selection = window.getSelection()
			range.selectNodeContents(element)
			range.collapse(false)
			selection?.removeAllRanges()
			selection?.addRange(range)
		} else {
			;(ref as EnrichedMarkdownTextInputInstance).focus()
		}
	}

	const restoreFocus = (id: BlockId) => {
		if (!shouldRestoreFocus) return
		requestAnimationFrame(() => requestAnimationFrame(() => focusBlock(id)))
	}

	const handleMoveUp = () => {
		if (!focusedBlockId) return
		pushUndoAction({ type: 'move', id: focusedBlockId, direction: 'down' })
		moveBlock.mutate({
			id: focusedBlockId,
			taskId: activeItemId as TaskId,
			direction: 'up'
		})
		restoreFocus(focusedBlockId)
	}

	const handleMoveDown = () => {
		if (!focusedBlockId) return
		pushUndoAction({ type: 'move', id: focusedBlockId, direction: 'up' })
		moveBlock.mutate({
			id: focusedBlockId,
			taskId: activeItemId as TaskId,
			direction: 'down'
		})
		restoreFocus(focusedBlockId)
	}

	const handleRemove = () => {
		if (!focusedBlockId) return

		const blocks = selectBlocks(activeItemId)(useBlockStore.getState())
		const removedBlock = blocks.find((block) => block.id === focusedBlockId)

		if (removedBlock) {
			const removedSiblings = blocks.filter(
				(block) =>
					(block.parent_id ?? null) === (removedBlock.parent_id ?? null)
			)
			const removedIndex = removedSiblings.findIndex(
				(block) => block.id === focusedBlockId
			)
			const afterId =
				removedIndex > 0 ? removedSiblings[removedIndex - 1].id : null

			pushUndoAction({ type: 'remove', removedBlock, afterId })
		}

		removeBlock.mutate({
			id: focusedBlockId,
			taskId: activeItemId as TaskId
		})
	}

	const handleChangeBlockType = (type: BlockType) => {
		if (!focusedBlock) return
		if (focusedBlock.type === type) return

		const applyTypeChange = () => {
			// Must run before the store update unmounts the current input
			holdFocus?.()

			pushUndoAction({
				type: 'update',
				id: focusedBlock.id,
				previousPatch: { type: focusedBlock.type }
			})

			// Optimistic: change type and clear local states
			useBlockStore
				.getState()
				.updateBlock(focusedBlock.id, activeItemId as TaskId, {
					type,
					states: []
				})

			useBlockStore.getState().enqueueOperation({
				type: 'update',
				id: focusedBlock.id,
				taskId: activeItemId as TaskId,
				patch: { type }
			})

			// Server: remove all block_states for this block
			void deleteAllBlockStates({ blockId: focusedBlock.id }).catch((error) => {
				console.error('Failed to delete block states:', error)
			})

			// Native focus puts the caret at the start of the remounted input
			if (shouldRestoreFocus && Platform.OS !== 'web') {
				pendingCaretToEnd.current = true
			}

			restoreFocus(focusedBlock.id)
		}

		const hasProgressStates = (focusedBlock.states?.length ?? 0) > 0

		if (hasProgressStates) {
			Alert.alert(
				'Сменить тип блока?',
				'При мене типа статистика прогресса по этому блоку будет удалена безвозвратно.',
				[
					{ text: t('buttons.Cancel'), style: 'cancel' },
					{
						text: 'Сменить',
						style: 'destructive',
						onPress: applyTypeChange
					}
				]
			)
			return
		}

		applyTypeChange()
	}

	const handleAddBlockWithType = (type: BlockType) => {
		const blocks = selectBlocks(activeItemId)(useBlockStore.getState())
		const lastBlock = blocks[blocks.length - 1] ?? null

		const afterId = focusedBlock?.id ?? lastBlock?.id ?? null
		const parentId = focusedBlock?.parent_id ?? null

		const optimisticId = `optimistic-${Date.now()}` as BlockId
		pendingFocusId.current = optimisticId

		createBlock.mutate({
			text_content: '',
			task_id: activeItemId,
			parent_id: parentId,
			type,
			optimisticId,
			afterId
		})

		restoreFocus(optimisticId)
	}

	const handleUndo = () => {
		const action = popUndoAction()
		if (!action) return

		if (action.type === 'remove') {
			const optimisticId = `optimistic-${Date.now()}` as BlockId
			pendingFocusId.current = optimisticId

			createBlock.mutate({
				text_content: action.removedBlock.text_content,
				task_id: activeItemId,
				parent_id: action.removedBlock.parent_id,
				type: action.removedBlock.type,
				settings: action.removedBlock.settings,
				optimisticId,
				afterId: action.afterId
			})
		}

		if (action.type === 'update') {
			updateBlock.mutate({
				id: action.id,
				taskId: activeItemId as TaskId,
				patch: action.previousPatch
			})
		}

		if (action.type === 'move') {
			moveBlock.mutate({
				id: action.id,
				taskId: activeItemId as TaskId,
				direction: action.direction
			})
		}
	}

	return {
		focusedBlock,
		canMoveUp,
		canMoveDown,
		undoStack,
		handleMoveUp,
		handleMoveDown,
		handleRemove,
		handleChangeBlockType,
		handleAddBlockWithType,
		handleUndo
	}
}
