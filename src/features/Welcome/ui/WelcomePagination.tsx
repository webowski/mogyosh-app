import { useWindowDimensions, View } from 'react-native'
import Animated, {
	interpolate,
	useAnimatedStyle,
	type SharedValue
} from 'react-native-reanimated'
import { StyleSheet } from 'react-native-unistyles'

import { ONBOARDING_SLIDES } from '../welcome.constants'

interface WelcomePaginationProps {
	scrollOffset: SharedValue<number>
}

export function WelcomePagination({ scrollOffset }: WelcomePaginationProps) {
	const { width } = useWindowDimensions()

	return (
		<View style={styles.WelcomePagination}>
			{ONBOARDING_SLIDES.map((slide, index) => (
				<WelcomePaginationDot
					key={slide.id}
					index={index}
					scrollOffset={scrollOffset}
					slideWidth={width}
				/>
			))}
		</View>
	)
}

interface WelcomePaginationDotProps {
	index: number
	slideWidth: number
	scrollOffset: SharedValue<number>
}

function WelcomePaginationDot({
	index,
	slideWidth,
	scrollOffset
}: WelcomePaginationDotProps) {
	const animatedStyle = useAnimatedStyle(() => {
		const inputRange = [
			(index - 1) * slideWidth,
			index * slideWidth,
			(index + 1) * slideWidth
		]

		const dotWidth = interpolate(
			scrollOffset.value,
			inputRange,
			[8, 24, 8],
			'clamp'
		)
		const dotOpacity = interpolate(
			scrollOffset.value,
			inputRange,
			[0.4, 1, 0.4],
			'clamp'
		)

		return {
			width: dotWidth,
			opacity: dotOpacity
		}
	})

	return (
		<Animated.View style={[styles.WelcomePagination__dot, animatedStyle]} />
	)
}

const styles = StyleSheet.create((theme) => ({
	WelcomePagination: {
		marginVertical: theme.spacing.md,
		flexDirection: 'row',
		justifyContent: 'center',
		gap: theme.spacing.xs
	},
	WelcomePagination__dot: {
		height: 8,
		borderRadius: 4,
		backgroundColor: theme.colors.primary
	}
}))
