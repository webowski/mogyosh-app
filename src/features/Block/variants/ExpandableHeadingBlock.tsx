import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from 'react-native-reanimated'
import { useUnistyles } from 'react-native-unistyles'

import type { BlockInputRefsMap, BlockProps } from '@/shared/domain/block'
import { TEXT_VARS } from '@/shared/styles/text'
import Checkbox from '@/shared/ui/Checkbox'
import { MarkdownInput } from '@/shared/ui/MarkdownInput'
import { useBlockLogic } from '../model/useBlockLogic'
import { blockStyles } from '../style'

type ExpandableHeadingVariant = 'h1e' | 'h2e' | 'h3e' | 'h4e'

const HEADING_SIZES: Record<ExpandableHeadingVariant, number> = {
	h1e: TEXT_VARS['h1'],
	h2e: TEXT_VARS['h2'],
	h3e: TEXT_VARS['h3'],
	h4e: TEXT_VARS['h4']
}

const TOGGLE_ICON_SIZE = 20

const getToggleIconMarginTop = (fontSize: number) => {
	const lineHeight = fontSize * 1.6
	const mathematicalCenter = (lineHeight - TOGGLE_ICON_SIZE) / 2

	// Optical correction: smaller headings need extra top offset
	// so the icon doesn't sit too high relative to the first line
	const opticalBoost = (TEXT_VARS.h1 - fontSize) * 0.3

	return mathematicalCenter + opticalBoost
}

type ExpandableHeadingBlockProps = BlockProps & {
	variant: ExpandableHeadingVariant
	inputRefs?: BlockInputRefsMap
	onExpandToggle: (expanded: boolean) => void
}

export default function ExpandableHeadingBlock({
	variant,
	inputRefs,
	data,
	pendingFocusId,
	onCheckToggle,
	onAddAfter,
	onRemove,
	onExpandToggle
}: ExpandableHeadingBlockProps) {
	const {
		inputRef,
		checked,
		checkedStyle,
		handleChangeText,
		handlePressCheckbox,
		handleFocus,
		handleAddAfter
	} = useBlockLogic({
		data,
		onCheckToggle,
		inputRefs,
		onAddAfter,
		pendingFocusId,
		blockType: variant
	})
	const { theme } = useUnistyles()
	const rotationProgress = useSharedValue(1) // 1 = expanded (90deg), 0 = collapsed
	const [isExpanded, setIsExpanded] = useState(false)

	const headingFontSize = HEADING_SIZES[variant]
	const toggleIconMarginTop = getToggleIconMarginTop(headingFontSize)

	const animatedIconStyle = useAnimatedStyle(() => ({
		transform: [{ rotate: `${rotationProgress.value * 90}deg` }]
	}))

	const toggleExpand = () => {
		const nextExpanded = !isExpanded
		rotationProgress.value = withTiming(nextExpanded ? 1 : 0, { duration: 100 })
		setIsExpanded(nextExpanded)
		onExpandToggle(nextExpanded)
	}

	return (
		<View style={blockStyles.Expandible}>
			<Pressable
				onPress={toggleExpand}
				style={{ marginRight: 0, marginTop: toggleIconMarginTop }}
			>
				<Animated.View style={animatedIconStyle}>
					<MaterialDesignIcons
						name='play'
						size={TOGGLE_ICON_SIZE}
						color={theme.colors.major}
					/>
				</Animated.View>
			</Pressable>

			<MarkdownInput
				ref={inputRef}
				blockText={data.text_content}
				style={[{ flex: 1 }, checkedStyle]}
				textStyle={blockStyles.heading(headingFontSize)}
				onChangeMarkdown={handleChangeText}
				onEnterPress={handleAddAfter}
				onFocus={handleFocus}
				onBackspaceOnEmpty={() => {
					onRemove?.()
				}}
			/>
			{data.settings?.checkable && (
				<Checkbox
					style={blockStyles.Block__checkbox}
					checked={checked}
					onPress={handlePressCheckbox}
				/>
			)}
		</View>
	)
}
