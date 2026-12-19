import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { useCallback, useMemo, useState } from 'react'
import { View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { KeyboardController } from 'react-native-keyboard-controller'
import Animated from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import type {
	BlockData,
	BlockInputRefsMap,
	BlockType
} from '@/shared/domain/block'
import type { BlockId } from '@/shared/domain/ids'
import { useEditorToolbarStore } from '@/shared/model/editorToolbar.store'
import { useDragSortRow } from '@/shared/modules/DragSort'
import { STYLE_VARS } from '@/shared/styles/common'
import { getOrderedSiblingIndex } from './model/block.utils'
import { useBlockActionPanelStore } from './model/blockActionPanel.store'
import {
	SWIPE_REVEAL_WIDTH,
	useBlockSwipeReveal
} from './model/useBlockSwipeReveal'
import { blockStyles, LIST_VARIANTS, VERTICAL_SPACING } from './style'
import BulletedBlock from './variants/BulletedBlock'
import CounterBlock from './variants/CounterBlock'
import ExpandableBlock from './variants/ExpandableBlock'
import ExpandableHeadingBlock from './variants/ExpandableHeadingBlock'
import HeadingBlock from './variants/HeadingBlock'
import ImageBlock from './variants/ImageBlock'
import LinkBlock from './variants/LinkBlock'
import OrderedBlock from './variants/OrderedBlock'
import ParagraphBlock from './variants/ParagraphBlock'
import StopwatchBlock from './variants/StopwatchBlock'
import TimerBlock from './variants/TimerBlock'

const getBlockTopSpacing = (
	variant: BlockType,
	previousVariant: BlockType | undefined,
	hasPreviousSibling: boolean
) => {
	if (LIST_VARIANTS.has(variant)) {
		const isAfterListItem =
			previousVariant !== undefined && LIST_VARIANTS.has(previousVariant)
		return isAfterListItem ? 0 : VERTICAL_SPACING.listStart
	}

	// No extra space for the first block on its level
	return hasPreviousSibling
		? (VERTICAL_SPACING.headingTop.get(variant) ?? 0)
		: 0
}

interface BlockNodeProps {
	data: BlockData
	depth: number
	variant: BlockType
	siblings?: BlockData[]
	inputRefs?: BlockInputRefsMap
	onAddAfter?: (afterId: BlockId, textAfterCursor?: string) => void
	onRemove?: (id: BlockId) => void
	pendingFocusId?: React.RefObject<BlockId | null>
	parentVariant?: BlockType
}

export default function BlockNode({
	data,
	variant = 'p',
	depth = 0,
	siblings,
	inputRefs,
	onAddAfter,
	onRemove,
	pendingFocusId,
	parentVariant
}: BlockNodeProps) {
	const [isChildShown, setIsChildShown] = useState(true)

	const { gesture, dragRowStyle, onLayout } = useDragSortRow(data.id, depth)

	const { theme } = useUnistyles()

	const setFocusedBlockId = useEditorToolbarStore(
		(state) => state.setFocusedBlockId
	)

	const openBlockActionPanel = useBlockActionPanelStore((state) => state.open)

	const handleOpenPanel = useCallback(() => {
		KeyboardController.dismiss()
		setFocusedBlockId(data.id)
		openBlockActionPanel()
	}, [data.id, setFocusedBlockId, openBlockActionPanel])

	const { swipeGesture, contentStyle, gearStyle } =
		useBlockSwipeReveal(handleOpenPanel)

	const rowGesture = useMemo(
		() => Gesture.Race(gesture, swipeGesture),
		[gesture, swipeGesture]
	)

	let content

	switch (variant) {
		case 'e':
			content = (
				<ExpandableBlock
					data={data}
					// depth={depth}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
					onExpandToggle={(expanded) => setIsChildShown(expanded)}
				/>
			)
			break

		case 'h1':
		case 'h2':
		case 'h3':
		case 'h4':
			content = (
				<HeadingBlock
					variant={variant}
					data={data}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
				/>
			)
			break

		case 'h1e':
		case 'h2e':
		case 'h3e':
		case 'h4e':
			content = (
				<ExpandableHeadingBlock
					variant={variant}
					data={data}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
					onExpandToggle={(expanded) => setIsChildShown(expanded)}
				/>
			)
			break

		case 'ul':
			content = (
				<BulletedBlock
					data={data}
					depth={depth}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
				/>
			)
			break

		case 'ol':
			content = (
				<OrderedBlock
					data={data}
					depth={depth}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
					orderIndex={getOrderedSiblingIndex(siblings ?? [data], data.id)}
				/>
			)
			break

		case 't':
			content = (
				<TimerBlock
					data={data}
					// depth={depth}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
				/>
			)
			break

		case 'sw':
			content = (
				<StopwatchBlock
					data={data}
					// depth={depth}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
				/>
			)
			break

		case 'c':
			content = (
				<CounterBlock
					data={data}
					// depth={depth}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
				/>
			)
			break

		case 'img':
			content = (
				<ImageBlock
					data={data}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
				/>
			)
			break

		case 'lnk':
			content = (
				<LinkBlock
					data={data}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
				/>
			)
			break

		// case 'p':
		default:
			content = (
				<ParagraphBlock
					data={data}
					// depth={depth}
					inputRefs={inputRefs}
					onAddAfter={(textAfterCursor) =>
						onAddAfter?.(data.id, textAfterCursor)
					}
					onRemove={() => onRemove?.(data.id)}
					pendingFocusId={pendingFocusId}
				/>
			)
	}

	// First sibling gets no extra top space: it directly follows its parent (or the list start)
	const siblingIndex = siblings
		? siblings.findIndex((item) => item.id === data.id)
		: 0
	const previousSibling =
		siblingIndex > 0 ? siblings?.[siblingIndex - 1] : undefined
	const previousVariant = previousSibling?.type ?? parentVariant

	const topSpacing = getBlockTopSpacing(
		variant,
		previousVariant,
		previousSibling !== undefined
	)

	return (
		<View style={styles.indent(depth)}>
			<GestureDetector gesture={rowGesture}>
				<Animated.View style={dragRowStyle}>
					<View style={styles.SwipeReveal}>
						<Animated.View style={contentStyle}>
							<View
								onLayout={onLayout}
								style={[
									blockStyles.Block,
									blockStyles.Block_spacedTop(topSpacing)
								]}
							>
								{content}
							</View>
						</Animated.View>
						<Animated.View style={[styles.SwipeReveal__editIcon, gearStyle]}>
							<MaterialDesignIcons
								name='pencil'
								size={24}
								color={theme.colors.minor}
							/>
						</Animated.View>
						{data.settings?.journaled && (
							<View style={blockStyles.Block__journaled} />
						)}
					</View>
					{isChildShown &&
						data.children.map((child) => (
							<BlockNode
								inputRefs={inputRefs}
								key={child.id}
								data={child}
								depth={depth + 1}
								variant={child.type}
								siblings={data.children}
								onAddAfter={onAddAfter}
								onRemove={onRemove}
								pendingFocusId={pendingFocusId}
								parentVariant={variant}
							/>
						))}
				</Animated.View>
			</GestureDetector>
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	indent: (depth: number) => ({
		paddingLeft: depth ? 24 : 0
	}),
	SwipeReveal: {
		position: 'relative'
	},
	SwipeReveal__editIcon: {
		position: 'absolute',
		top: 0,
		bottom: 0,
		right: STYLE_VARS.sidePadding * -1,
		width: SWIPE_REVEAL_WIDTH,
		alignItems: 'center',
		justifyContent: 'center',
		pointerEvents: 'none'
	}
}))
