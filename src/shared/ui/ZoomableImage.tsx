import { Image } from 'expo-image'
import { useWindowDimensions, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
	interpolate,
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

const MIN_SCALE = 1
const MAX_SCALE = 5
const DOUBLE_TAP_SCALE = 2.5
const CLOSE_DISTANCE = 120
const CLOSE_VELOCITY = 800

interface ZoomableImageProps {
	uri: string
	onClose: () => void
}

export default function ZoomableImage({ uri, onClose }: ZoomableImageProps) {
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
			if (scale.value <= MIN_SCALE) {
				// Swipe down to close, only with one finger
				if (event.numberOfPointers === 1) {
					translateY.value = Math.max(event.translationY, 0)
				}
				return
			}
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
		.onEnd((event) => {
			if (scale.value <= MIN_SCALE) {
				if (
					translateY.value > CLOSE_DISTANCE ||
					event.velocityY > CLOSE_VELOCITY
				) {
					scheduleOnRN(onClose)
					return
				}
				translateY.value = withTiming(0)
				return
			}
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

	const backdropStyle = useAnimatedStyle(() => ({
		opacity:
			scale.value <= MIN_SCALE
				? interpolate(translateY.value, [0, height / 2], [1, 0.2], 'clamp')
				: 1
	}))

	return (
		<View style={{ flex: 1 }}>
			<Animated.View
				style={[
					{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						backgroundColor: '#000'
					},
					{ backgroundColor: '#000' },
					backdropStyle
				]}
			/>
			<GestureDetector gesture={composedGesture}>
				<Animated.View style={[{ flex: 1 }, animatedStyle]}>
					<Image source={{ uri }} style={{ flex: 1 }} contentFit='contain' />
				</Animated.View>
			</GestureDetector>
		</View>
	)
}
