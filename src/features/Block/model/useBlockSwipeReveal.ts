import { usePanGesture } from 'react-native-gesture-handler'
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

	const swipeGesture = usePanGesture({
		activeOffsetX: -10,
		failOffsetX: 10,
		failOffsetY: [-10, 10],
		onUpdate: (event) => {
			'worklet'
			swipeOffset.set(
				Math.min(Math.max(-event.translationX, 0), SWIPE_REVEAL_WIDTH)
			)
		},
		onDeactivate: (event) => {
			'worklet'
			if (!event.canceled && swipeOffset.get() >= SWIPE_OPEN_THRESHOLD) {
				scheduleOnRN(onOpen)
			}
		},
		onFinalize: () => {
			'worklet'
			swipeOffset.set(withTiming(0))
		}
	})

	const contentStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: -swipeOffset.get() }]
	}))

	const gearStyle = useAnimatedStyle(() => ({
		opacity: interpolate(
			swipeOffset.get(),
			[0, SWIPE_REVEAL_WIDTH],
			[0, 1],
			Extrapolation.CLAMP
		),
		transform: [{ translateX: SWIPE_REVEAL_WIDTH - swipeOffset.get() }]
	}))

	return { swipeGesture, contentStyle, gearStyle }
}
