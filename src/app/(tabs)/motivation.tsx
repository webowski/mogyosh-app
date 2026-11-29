import { useFocusEffect } from 'expo-router'
import { useCallback } from 'react'
import { ActivityIndicator, Platform, Text, View } from 'react-native'
import type { EnrichedMarkdownTextInputInstance } from 'react-native-enriched-markdown'
import { useShallow } from 'zustand/react/shallow'

import {
	BlockDragSortLayer,
	buildBlockTree,
	useBlocks,
	useBlockStore,
	useCreateBlock,
	useRemoveBlock,
	useSyncBlocks
} from '@/features/Block'
import { useMotivationItemId } from '@/features/Motivation'
import type { BlockId, TaskId } from '@/shared/domain/ids'
import { useEditorToolbarStore } from '@/shared/model/editorToolbar.store'
import { commonStyles } from '@/shared/styles/common'

export default function MotivationScreen() {
	const inputRefs = useEditorToolbarStore((state) => state.inputRefs)

	const pendingFocusId = useEditorToolbarStore((state) => state.pendingFocusId)
	const setActiveItemId = useEditorToolbarStore(
		(state) => state.setActiveItemId
	)

	const createBlock = useCreateBlock()
	const removeBlock = useRemoveBlock()

	// Resolve (or create) the exclusive motivation task
	const { data: motivationTaskId, isLoading: isLoadingMotivationTask } =
		useMotivationItemId()

	// Make this task the selected one while the screen is mounted
	useFocusEffect(
		useCallback(() => {
			if (motivationTaskId) setActiveItemId(motivationTaskId)
		}, [motivationTaskId, setActiveItemId])
	)

	// Load from server and sync into store
	const { isLoading: isLoadingBlocks, error } = useBlocks(
		motivationTaskId ?? null
	)

	// UI reads from Zustand store directly
	const blocks = useBlockStore(
		useShallow((state) =>
			motivationTaskId ? (state.blocksByTask[motivationTaskId] ?? []) : []
		)
	)

	// Start sync worker
	useSyncBlocks()

	const blockTree = buildBlockTree(blocks)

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

	const handleAddBlock = (afterId?: BlockId, initialText?: string) => {
		if (!motivationTaskId) return

		const optimisticId = `optimistic-${Date.now()}` as BlockId
		pendingFocusId.current = optimisticId

		createBlock.mutate({
			text_content: initialText ?? '',
			task_id: motivationTaskId,
			parent_id: null,
			type: 'p',
			optimisticId,
			afterId: afterId ?? null
		})
	}

	const handleRemove = (removeId: BlockId) => {
		if (!motivationTaskId) return

		const index = blocks.findIndex((s) => s.id === removeId)
		const previousBlock = index > 0 ? blocks[index - 1] : null

		if (previousBlock) {
			focusBlock(previousBlock.id)
		}

		removeBlock.mutate({ id: removeId, taskId: motivationTaskId })
	}

	if (isLoadingMotivationTask || isLoadingBlocks)
		return (
			<View style={commonStyles.mainArea}>
				<ActivityIndicator />
			</View>
		)

	if (error)
		return (
			<View style={commonStyles.mainArea}>
				<Text>
					Ошибка загрузки:{' '}
					{error instanceof Error ? error.message : 'Неизвестная ошибка'}
				</Text>
			</View>
		)

	return (
		<BlockDragSortLayer
			blockTree={blockTree}
			taskId={motivationTaskId as TaskId}
			inputRefs={inputRefs}
			pendingFocusId={pendingFocusId}
			onAddBlock={handleAddBlock}
			onRemoveBlock={handleRemove}
		/>
	)
}
