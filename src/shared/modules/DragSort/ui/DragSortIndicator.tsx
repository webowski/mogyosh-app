import type { StyleProp, ViewStyle } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { useUnistyles } from 'react-native-unistyles'

import { useDragSortContext } from '../model/DragSortContext'

type DragSortIndicatorProps = {
	style?: StyleProp<ViewStyle>
}

export function DragSortIndicator({ style }: DragSortIndicatorProps) {
	const { state, indentStep } = useDragSortContext()
	const { theme } = useUnistyles()

	const indicatorStyle = useAnimatedStyle(() => {
		if (!state.active.get()) return { opacity: 0 }

		const order = state.flatOrder.get()
		const heights = state.rowHeights.get()
		const dropIndex = state.dropIndex.get()

		let cumulativeY = 0
		for (let i = 0; i < dropIndex && i < order.length; i++) {
			cumulativeY += heights[order[i].id] ?? 0
		}

		return {
			opacity: 1,
			transform: [
				{ translateY: cumulativeY - 1 },
				{ translateX: state.dropDepth.get() * indentStep }
			]
		}
	})

	return (
		<Animated.View
			pointerEvents='none'
			style={[
				{
					position: 'absolute',
					zIndex: 20,
					left: 0,
					right: 0,
					height: 2,
					borderRadius: 1,
					backgroundColor: theme.colors.primarySubtle
				},
				indicatorStyle
			]}
		/>
	)
}
