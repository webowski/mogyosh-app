import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useWindowDimensions, View } from 'react-native'
import { useAnimatedReaction, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { StyleSheet } from 'react-native-unistyles'
import { scheduleOnRN } from 'react-native-worklets'

import { useWelcomeStore } from '@/features/Welcome/model/welcome.store'
import { WelcomeIllustration } from '@/features/Welcome/ui/WelcomeIllustration'
import { WelcomePagination } from '@/features/Welcome/ui/WelcomePagination'
import {
	WelcomeSwiper,
	type WelcomeSwiperRef
} from '@/features/Welcome/ui/WelcomeSwiper'
import { WELCOME_SLIDES } from '@/features/Welcome/welcome.constants'
import { STYLE_VARS } from '@/shared/styles/common'
import { Button } from '@/shared/ui/Button'

export default function WelcomeScreen() {
	const insets = useSafeAreaInsets()
	const { t } = useTranslation()
	const scrollOffset = useSharedValue(0)
	const setWelcomeCompleted = useWelcomeStore(
		(state) => state.setWelcomeCompleted
	)

	const { width } = useWindowDimensions()
	const lastSlideIndex = WELCOME_SLIDES.length - 1
	const [isLastSlide, setIsLastSlide] = useState(false)

	useAnimatedReaction(
		() => Math.round(scrollOffset.value / width),
		(currentIndex, previousIndex) => {
			if (currentIndex !== previousIndex) {
				scheduleOnRN(setIsLastSlide, currentIndex >= lastSlideIndex)
			}
		}
	)

	const swiperRef = useRef<WelcomeSwiperRef>(null)

	const handleNext = () => {
		const nextIndex = Math.round(scrollOffset.value / width) + 1
		swiperRef.current?.scrollToIndex(nextIndex)
	}

	const handleFinish = () => {
		setWelcomeCompleted()
	}

	return (
		<View
			style={[
				styles.WelcomeScreen,
				{
					paddingTop: insets.top + STYLE_VARS.sidePadding_sm,
					paddingBottom: insets.bottom
				}
			]}
		>
			<View style={styles.WelcomeScreen__topSection}>
				<Button variant='bare'>{t('screen.welcome.Skip')}</Button>
			</View>
			<View style={styles.WelcomeScreen__content}>
				<WelcomeIllustration scrollOffset={scrollOffset} />
				<WelcomeSwiper ref={swiperRef} scrollOffset={scrollOffset} />
			</View>
			<WelcomePagination scrollOffset={scrollOffset} />
			<View style={styles.WelcomeScreen__bottomSection}>
				{isLastSlide ? (
					<Button variant='default' size='lg' onPress={handleFinish}>
						{t('screen.welcome.Start')}
					</Button>
				) : (
					<Button variant='default' size='lg' onPress={handleNext}>
						{t('screen.welcome.Next')}
					</Button>
				)}
			</View>
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	WelcomeScreen: {
		flex: 1,
		backgroundColor: theme.colors.surface
	},
	WelcomeScreen__topSection: {
		alignItems: 'flex-end',
		marginHorizontal: theme.spacing.lg
	},
	WelcomeScreen__content: {
		flex: 1,
		justifyContent: 'center'
	},
	WelcomeScreen__bottomSection: {
		marginHorizontal: theme.spacing.lg,
		marginBottom: theme.spacing.lg
	}
}))
