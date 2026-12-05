import { Image } from 'expo-image'
import { useWindowDimensions } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from 'react-native-reanimated'

const MIN_SCALE = 1
const MAX_SCALE = 5
const DOUBLE_TAP_SCALE = 2.5

interface ZoomableImageProps {
	uri: string
}

export default function ZoomableImage({ uri }: ZoomableImageProps) {
	const { width, height } = useWindowDimensions()

	const scale = useSharedValue(1)
	const savedScale = useSharedValue(1)
	const translateX = useSharedValue(0)
	const translateY = useSharedValue(0)
	const savedTranslateX = useSharedValue(0)
	const savedTranslateY = useSharedValue(0)

	const pinchGesture = Gesture.Pinch()
		.onUpdate((event) => {
			scale.value = Math.min(
				Math.max(savedScale.value * event.scale, MIN_SCALE * 0.5),
				MAX_SCALE
			)
		})
		.onEnd(() => {
			const finalScale = Math.max(scale.value, MIN_SCALE)
			scale.value = withTiming(finalScale)
			savedScale.value = finalScale

			if (finalScale === MIN_SCALE) {
				translateX.value = withTiming(0)
				translateY.value = withTiming(0)
				savedTranslateX.value = 0
				savedTranslateY.value = 0
			}
		})

	const panGesture = Gesture.Pan()
		.onUpdate((event) => {
			if (scale.value <= MIN_SCALE) return
			const maxTranslateX = (width * scale.value - width) / 2
			const maxTranslateY = (height * scale.value - height) / 2
			translateX.value = Math.min(
				Math.max(savedTranslateX.value + event.translationX, -maxTranslateX),
				maxTranslateX
			)
			translateY.value = Math.min(
				Math.max(savedTranslateY.value + event.translationY, -maxTranslateY),
				maxTranslateY
			)
		})
		.onEnd(() => {
			savedTranslateX.value = translateX.value
			savedTranslateY.value = translateY.value
		})

	const doubleTapGesture = Gesture.Tap()
		.numberOfTaps(2)
		.onEnd(() => {
			const nextScale = scale.value > MIN_SCALE ? MIN_SCALE : DOUBLE_TAP_SCALE
			scale.value = withTiming(nextScale)
			savedScale.value = nextScale
			translateX.value = withTiming(0)
			translateY.value = withTiming(0)
			savedTranslateX.value = 0
			savedTranslateY.value = 0
		})

	const composedGesture = Gesture.Simultaneous(
		pinchGesture,
		panGesture,
		doubleTapGesture
	)

	const animatedStyle = useAnimatedStyle(() => ({
		transform: [
			{ translateX: translateX.value },
			{ translateY: translateY.value },
			{ scale: scale.value }
		]
	}))

	return (
		<GestureDetector gesture={composedGesture}>
			<Animated.View style={[{ flex: 1 }, animatedStyle]}>
				<Image source={{ uri }} style={{ flex: 1 }} contentFit='contain' />
			</Animated.View>
		</GestureDetector>
	)
}
