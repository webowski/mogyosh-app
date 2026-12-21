import { useWindowDimensions } from 'react-native'
import {
	interpolate,
	interpolateColor,
	useDerivedValue,
	type SharedValue
} from 'react-native-reanimated'
import { Canvas, RoundedRect } from 'react-native-skia'
import { useUnistyles } from 'react-native-unistyles'

import { SLIDE_SHAPES, type ShapeColorKey } from './welcomeIllustrationShapes'

interface WelcomeIllustrationProps {
	scrollOffset: SharedValue<number>
}

interface MorphShapeProps {
	shapeIndex: number
	progress: SharedValue<number>
	centerX: number
	centerY: number
	colors: Record<ShapeColorKey, string>
}

function MorphShape({
	shapeIndex,
	progress,
	centerX,
	centerY,
	colors
}: MorphShapeProps) {
	const shapeStates = SLIDE_SHAPES.map((slide) => slide[shapeIndex])
	const inputRange = shapeStates.map((_, index) => index)
	const xValues = shapeStates.map((state) => centerX + state.x)
	const yValues = shapeStates.map((state) => centerY + state.y)
	const widthValues = shapeStates.map((state) => state.width)
	const heightValues = shapeStates.map((state) => state.height)
	const radiusValues = shapeStates.map((state) => state.radius)
	const colorValues = shapeStates.map((state) => colors[state.color])
	const opacityValues = shapeStates.map((state) => state.opacity)

	const x = useDerivedValue(() =>
		interpolate(progress.value, inputRange, xValues, 'clamp')
	)
	const y = useDerivedValue(() =>
		interpolate(progress.value, inputRange, yValues, 'clamp')
	)
	const width = useDerivedValue(() =>
		interpolate(progress.value, inputRange, widthValues, 'clamp')
	)
	const height = useDerivedValue(() =>
		interpolate(progress.value, inputRange, heightValues, 'clamp')
	)
	const radius = useDerivedValue(() =>
		interpolate(progress.value, inputRange, radiusValues, 'clamp')
	)
	const color = useDerivedValue(() =>
		interpolateColor(progress.value, inputRange, colorValues)
	)
	const opacity = useDerivedValue(() =>
		interpolate(progress.value, inputRange, opacityValues, 'clamp')
	)

	return (
		<RoundedRect
			x={x}
			y={y}
			width={width}
			height={height}
			r={radius}
			color={color}
			opacity={opacity}
		/>
	)
}

export function WelcomeIllustration({
	scrollOffset
}: WelcomeIllustrationProps) {
	const { width, height } = useWindowDimensions()
	const { theme } = useUnistyles()

	// const illustrationHeight = Math.min(height * 0.42, 320)
	const illustrationHeight = Math.min(height * 0.36, 280)
	const illustrationWidth = width

	const progress = useDerivedValue(() => {
		return scrollOffset.value / width
	})

	// --- Colors from theme ---
	const colors: Record<ShapeColorKey, string> = {
		primary: theme.colors.primary,
		primarySubtle: theme.colors.primarySubtler,
		success: theme.colors.success,
		muted: theme.colors.mutedSubtlerFill,
		surface: theme.colors.surface
	}

	// Center of canvas
	const centerX = illustrationWidth / 2
	const centerY = illustrationHeight / 2

	return (
		<Canvas style={{ width: illustrationWidth, height: illustrationHeight }}>
			{SLIDE_SHAPES[0].map((_, shapeIndex) => (
				<MorphShape
					key={shapeIndex}
					shapeIndex={shapeIndex}
					progress={progress}
					centerX={centerX}
					centerY={centerY}
					colors={colors}
				/>
			))}
		</Canvas>
	)
}
