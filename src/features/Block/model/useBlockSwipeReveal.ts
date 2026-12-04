import { useMemo } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import {
	Extrapolation,
	interpolate,
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

export const SWIPE_REVEAL_WIDTH = 56
const SWIPE_OPEN_THRESHOLD = 40

export function useBlockSwipeReveal(onOpen: () => void) {
	const swipeOffset = useSharedValue(0)

	const swipeGesture = useMemo(
		() =>
			Gesture.Pan()
				.activeOffsetX(-10)
				.failOffsetX(10)
				.failOffsetY([-10, 10])
				.onUpdate((event) => {
					'worklet'
					swipeOffset.value = Math.min(
						Math.max(-event.translationX, 0),
						SWIPE_REVEAL_WIDTH
					)
				})
				.onEnd((_event, success) => {
					'worklet'
					if (success && swipeOffset.value >= SWIPE_OPEN_THRESHOLD) {
						scheduleOnRN(onOpen)
					}
				})
				.onFinalize(() => {
					'worklet'
					swipeOffset.value = withTiming(0)
				}),
		[onOpen, swipeOffset]
	)

	const contentStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: -swipeOffset.value }]
	}))

	const gearStyle = useAnimatedStyle(() => ({
		opacity: interpolate(
			swipeOffset.value,
			[0, SWIPE_REVEAL_WIDTH],
			[0, 1],
			Extrapolation.CLAMP
		),
		transform: [{ translateX: SWIPE_REVEAL_WIDTH - swipeOffset.value }]
	}))

	return { swipeGesture, contentStyle, gearStyle }
}
