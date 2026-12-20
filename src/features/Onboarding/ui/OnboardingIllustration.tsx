import { useWindowDimensions } from 'react-native'
import {
	interpolate,
	type SharedValue,
	useDerivedValue
} from 'react-native-reanimated'
import {
	Canvas,
	Circle,
	Group,
	Path,
	RoundedRect,
	vec
} from 'react-native-skia'
import { useUnistyles } from 'react-native-unistyles'

interface OnboardingIllustrationProps {
	scrollOffset: SharedValue<number>
}

const SLIDE_COUNT = 5

function useSlideAnimation(progress: SharedValue<number>, index: number) {
	// Opacity of a slide (peaks at its index)
	const opacity = useDerivedValue(() => {
		const distance = Math.abs(progress.value - index)
		return interpolate(distance, [0, 0.7, 1.2], [1, 0.35, 0], 'clamp')
	})

	const transform = useDerivedValue(() => {
		const distance = Math.abs(progress.value - index)
		return [{ scale: interpolate(distance, [0, 1], [1, 0.88], 'clamp') }]
	})

	return { opacity, transform }
}

export function OnboardingIllustration({
	scrollOffset
}: OnboardingIllustrationProps) {
	const { width, height } = useWindowDimensions()
	const { theme } = useUnistyles()

	const illustrationHeight = Math.min(height * 0.42, 320)
	const illustrationWidth = width

	const progress = useDerivedValue(() => {
		return scrollOffset.value / width
	})

	// --- Colors from theme ---
	const primary = theme.colors.primary
	const primarySubtle = theme.colors.primarySubtler
	const success = theme.colors.success
	const muted = theme.colors.mutedSubtlerFill

	// Helper: opacity of a slide (peaks at its index)
	const firstSlideAnimation = useSlideAnimation(progress, 0)
	const secondSlideAnimation = useSlideAnimation(progress, 1)
	const thirdSlideAnimation = useSlideAnimation(progress, 2)
	const fourthSlideAnimation = useSlideAnimation(progress, 3)
	const fifthSlideAnimation = useSlideAnimation(progress, 4)

	// Center of canvas
	const cx = illustrationWidth / 2
	const cy = illustrationHeight / 2

	return (
		<Canvas style={{ width: illustrationWidth, height: illustrationHeight }}>
			{/* ========== SLIDE 0: Calendar + tasks ========== */}
			<Group
				origin={vec(cx, cy)}
				opacity={firstSlideAnimation.opacity}
				transform={firstSlideAnimation.transform}
			>
				{/* Calendar grid background */}
				<RoundedRect
					x={cx - 90}
					y={cy - 70}
					width={180}
					height={140}
					r={16}
					color={primarySubtle}
				/>
				{/* Grid lines (simple) */}
				{[0, 1, 2].map((row) =>
					[0, 1, 2].map((col) => (
						<RoundedRect
							key={`${row}-${col}`}
							x={cx - 70 + col * 50}
							y={cy - 50 + row * 42}
							width={36}
							height={28}
							r={6}
							color={theme.colors.surface}
						/>
					))
				)}
				{/* Floating task cards */}
				<RoundedRect
					x={cx - 110}
					y={cy - 30}
					width={52}
					height={18}
					r={6}
					color={primary}
				/>
				<RoundedRect
					x={cx + 40}
					y={cy + 10}
					width={60}
					height={18}
					r={6}
					color={success}
				/>
				{/* Plus button */}
				<Circle cx={cx + 70} cy={cy - 55} r={16} color={primary} />
			</Group>

			{/* ========== SLIDE 1: Editor blocks ========== */}
			<Group
				origin={vec(cx, cy)}
				opacity={secondSlideAnimation.opacity}
				transform={secondSlideAnimation.transform}
			>
				{/* Content blocks */}
				<RoundedRect
					x={cx - 85}
					y={cy - 75}
					width={170}
					height={28}
					r={8}
					color={primarySubtle}
				/>
				<RoundedRect
					x={cx - 85}
					y={cy - 35}
					width={170}
					height={44}
					r={8}
					color={primarySubtle}
				/>
				{/* Checklist dots */}
				<Circle cx={cx - 65} cy={cy - 18} r={5} color={primary} />
				<Circle cx={cx - 65} cy={cy + 2} r={5} color={muted} />
				{/* Counter circle */}
				<Circle cx={cx - 40} cy={cy + 45} r={22} color={primarySubtle} />
				<Circle cx={cx - 40} cy={cy + 45} r={14} color={primary} />
				{/* Timer arc-ish */}
				<Circle cx={cx + 45} cy={cy + 45} r={22} color={primarySubtle} />
				<Circle cx={cx + 45} cy={cy + 45} r={14} color={success} />
			</Group>

			{/* ========== SLIDE 2: Statistics ========== */}
			<Group
				origin={vec(cx, cy)}
				opacity={thirdSlideAnimation.opacity}
				transform={thirdSlideAnimation.transform}
			>
				{/* Progress rings */}
				<Circle cx={cx - 55} cy={cy - 25} r={32} color={primarySubtle} />
				<Circle cx={cx - 55} cy={cy - 25} r={20} color={primary} />
				<Circle cx={cx + 55} cy={cy - 25} r={28} color={primarySubtle} />
				<Circle cx={cx + 55} cy={cy - 25} r={16} color={success} />
				{/* Bars */}
				{[0, 1, 2, 3].map((index) => {
					const barHeight = 30 + index * 18
					return (
						<RoundedRect
							key={index}
							x={cx - 70 + index * 38}
							y={cy + 55 - barHeight}
							width={22}
							height={barHeight}
							r={6}
							color={index % 2 === 0 ? primary : success}
						/>
					)
				})}
			</Group>

			{/* ========== SLIDE 3: Schema / Mind-map ========== */}
			<Group
				origin={vec(cx, cy)}
				opacity={fourthSlideAnimation.opacity}
				transform={fourthSlideAnimation.transform}
			>
				{/* Central node */}
				<Circle cx={cx} cy={cy} r={28} color={primary} />
				{/* Connected nodes */}
				{[
					{ x: -75, y: -55, r: 16 },
					{ x: 80, y: -40, r: 14 },
					{ x: -70, y: 55, r: 18 },
					{ x: 75, y: 50, r: 15 },
					{ x: 0, y: -80, r: 12 }
				].map((node, index) => (
					<Group key={index}>
						{/* Simple line from center */}
						<Path
							path={`M ${cx} ${cy} L ${cx + node.x} ${cy + node.y}`}
							color={primarySubtle}
							style='stroke'
							strokeWidth={2}
						/>
						<Circle
							cx={cx + node.x}
							cy={cy + node.y}
							r={node.r}
							color={index % 2 === 0 ? primary : success}
						/>
					</Group>
				))}
			</Group>

			{/* ========== SLIDE 4: Motivation path ========== */}
			<Group
				origin={vec(cx, cy)}
				opacity={fifthSlideAnimation.opacity}
				transform={fifthSlideAnimation.transform}
			>
				{/* Path */}
				<Path
					path={`M ${cx - 40} ${cy + 70}
					      Q ${cx - 60} ${cy + 20} ${cx - 10} ${cy - 10}
					      Q ${cx + 50} ${cy - 50} ${cx + 20} ${cy - 80}`}
					color={primarySubtle}
					style='stroke'
					strokeWidth={6}
					strokeCap='round'
				/>
				{/* Milestones */}
				<Circle cx={cx - 40} cy={cy + 70} r={8} color={muted} />
				<Circle cx={cx - 10} cy={cy - 10} r={8} color={primary} />
				{/* Goal */}
				<Circle cx={cx + 20} cy={cy - 80} r={22} color={primarySubtle} />
				<Circle cx={cx + 20} cy={cy - 80} r={12} color={success} />
			</Group>
		</Canvas>
	)
}
