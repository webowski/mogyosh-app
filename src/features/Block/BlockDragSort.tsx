import type { Ref, RefObject } from 'react'
import { useCallback, useEffect, useRef } from 'react'
import { Platform, Pressable } from 'react-native'
import { Pressable as GesturePressable } from 'react-native-gesture-handler'
import {
	KeyboardAwareScrollView,
	KeyboardAwareScrollViewRef
} from 'react-native-keyboard-controller'
import { AnimatedScrollViewComponent } from 'react-native-keyboard-controller/lib/typescript/components/ScrollViewWithBottomPadding'
import Animated from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import type { BlockData, BlockInputRefsMap } from '@/shared/domain/block'
import BlockNode from './BlockNode'
import { flattenBlockTree } from './model/block.utils'
import { reorderBlock } from './model/useReorderBlock'

import type { BlockId, TaskId } from '@/shared/domain/ids'
import { useEditorToolbarStore } from '@/shared/model/editorToolbar.store'
import {
	DragSortIndicator,
	DragSortProvider,
	useDragSortAutoScroll,
	useDragSortContainerRef,
	useDragSortScroll,
	useSyncDragSortFlatOrder,
	type DragSortDropPayload
} from '@/shared/modules/DragSort'
import { staticStyles, STYLE_VARS } from '@/shared/styles/common'
import BlockDraftAdd, { type BlockDraftAddHandle } from './BlockDraftAdd'

// Gives the newly focused input time to get its final layout
const SCROLL_TO_FOCUSED_BLOCK_DELAY_MS = 100

type BlockDragSortLayerProps = {
	blockTree: BlockData[]
	taskId: TaskId
	inputRefs: BlockInputRefsMap
	pendingFocusId: RefObject<BlockId | null>
	onAddBlock: (afterId?: BlockId, initialText?: string) => void
	onRemoveBlock: (removeId: BlockId) => void
}

export function BlockDragSortLayer({
	blockTree,
	taskId,
	inputRefs,
	pendingFocusId,
	onAddBlock,
	onRemoveBlock
}: BlockDragSortLayerProps) {
	const handleDrop = useCallback(
		(payload: DragSortDropPayload<BlockId>) => {
			reorderBlock({
				id: payload.id,
				taskId,
				newParentId: payload.parentId,
				prevId: payload.prevId,
				nextId: payload.nextId
			})
		},
		[taskId]
	)

	return (
		<DragSortProvider onDrop={handleDrop}>
			<BlockDragSortContent
				blockTree={blockTree}
				inputRefs={inputRefs}
				pendingFocusId={pendingFocusId}
				onAddBlock={onAddBlock}
				onRemoveBlock={onRemoveBlock}
			/>
		</DragSortProvider>
	)
}

type BlockDragSortContentProps = Omit<BlockDragSortLayerProps, 'taskId'>

export function BlockDragSortContent({
	blockTree,
	inputRefs,
	pendingFocusId,
	onAddBlock,
	onRemoveBlock
}: BlockDragSortContentProps) {
	const { theme } = useUnistyles()

	const { scrollAnimatedRef, scrollHandler } = useDragSortScroll()
	useDragSortAutoScroll(scrollAnimatedRef)
	useSyncDragSortFlatOrder(flattenBlockTree(blockTree))
	const containerRef = useDragSortContainerRef()
	const draftAddRef = useRef<BlockDraftAddHandle>(null)
	const focusedBlockId = useEditorToolbarStore((state) => state.focusedBlockId)

	useEffect(() => {
		if (!focusedBlockId || Platform.OS === 'web') return

		const timeoutId = setTimeout(() => {
			const scrollView =
				scrollAnimatedRef.current as unknown as KeyboardAwareScrollViewRef | null

			scrollView?.assureFocusedInputVisible()
		}, SCROLL_TO_FOCUSED_BLOCK_DELAY_MS)

		return () => clearTimeout(timeoutId)
	}, [focusedBlockId, scrollAnimatedRef])

	return (
		<KeyboardAwareScrollView
			ref={scrollAnimatedRef as unknown as Ref<KeyboardAwareScrollViewRef>}
			ScrollViewComponent={
				Animated.ScrollView as unknown as AnimatedScrollViewComponent
			}
			onScroll={scrollHandler}
			scrollEventThrottle={16}
			style={[
				staticStyles.ScrollBox,
				{ backgroundColor: theme.colors.surfaceSubtle }
			]}
			contentContainerStyle={{ flexGrow: 1 }}
			overScrollMode='never'
			bottomOffset={STYLE_VARS.editorToolbarHeight * 1.25}
			keyboardShouldPersistTaps='always'
			keyboardDismissMode='none'
		>
			<GesturePressable
				style={staticStyles.ScrollBox__inner}
				// onPress={() => {
				// 	// Dismiss only when the press is not handled by a child (TextInput etc.)
				// 	if (KeyboardController.isVisible()) {
				// 		KeyboardController.dismiss()
				// 	}
				// }}
				accessibilityRole={undefined}
				android_disableSound
			>
				<Animated.View ref={containerRef} style={{ position: 'relative' }}>
					{blockTree.map((blockData) => (
						<BlockNode
							inputRefs={inputRefs}
							key={blockData.stableKey ?? blockData.id}
							data={blockData}
							depth={0}
							variant={blockData.type}
							siblings={blockTree}
							onAddAfter={onAddBlock}
							onRemove={onRemoveBlock}
							pendingFocusId={pendingFocusId}
						/>
					))}
					<DragSortIndicator />
				</Animated.View>
				{/* <Pressable style={[styles.ButtonAdd]} onPress={() => onAddBlock()}>
					<MaterialIcons name='add' size={28} color={theme.colors.minor} />
				</Pressable> */}
				<Pressable
					style={styles.DraftAddArea}
					onPress={() => draftAddRef.current?.startEditing()}
				>
					<BlockDraftAdd
						ref={draftAddRef}
						onAddBlock={(initialText) => onAddBlock(undefined, initialText)}
					/>
				</Pressable>
			</GesturePressable>
		</KeyboardAwareScrollView>
	)
}

const styles = StyleSheet.create((theme) => ({
	ButtonAdd: {
		marginTop: 4,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		paddingVertical: theme.spacing.xs,
		backgroundColor: theme.colors.mutedSubtleFill,
		borderTopLeftRadius: STYLE_VARS.radius_sm,
		borderTopRightRadius: STYLE_VARS.radius_sm,
		borderBottomLeftRadius: STYLE_VARS.radius_lg,
		borderBottomRightRadius: STYLE_VARS.radius_lg
	},
	DraftAddArea: {
		flexGrow: 1
	}
}))
