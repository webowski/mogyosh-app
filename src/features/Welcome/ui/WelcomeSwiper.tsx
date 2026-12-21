import { forwardRef, useImperativeHandle, useRef } from 'react'
import { useWindowDimensions } from 'react-native'
import Animated, {
	useAnimatedScrollHandler,
	type SharedValue
} from 'react-native-reanimated'

import { WELCOME_SLIDES } from '../welcome.constants'
import { WelcomeSlide } from './WelcomeSlide'

export interface WelcomeSwiperRef {
	scrollToIndex: (index: number) => void
}

interface WelcomeSwiperProps {
	scrollOffset: SharedValue<number>
}

export const WelcomeSwiper = forwardRef<WelcomeSwiperRef, WelcomeSwiperProps>(
	({ scrollOffset }, ref) => {
		const { width } = useWindowDimensions()
		const scrollViewRef = useRef<Animated.ScrollView>(null)

		useImperativeHandle(ref, () => ({
			scrollToIndex: (index: number) => {
				scrollViewRef.current?.scrollTo({ x: index * width, animated: true })
			}
		}))

		const scrollHandler = useAnimatedScrollHandler({
			onScroll: (event) => {
				scrollOffset.value = event.contentOffset.x
			}
		})

		return (
			<Animated.ScrollView
				ref={scrollViewRef}
				style={{ flexGrow: 0 }}
				horizontal
				pagingEnabled
				showsHorizontalScrollIndicator={false}
				onScroll={scrollHandler}
				scrollEventThrottle={16}
				snapToInterval={width}
				disableIntervalMomentum
				decelerationRate='fast'
				overScrollMode='never'
			>
				{WELCOME_SLIDES.map((slide) => (
					<WelcomeSlide key={slide.id} slide={slide} />
				))}
			</Animated.ScrollView>
		)
	}
)

WelcomeSwiper.displayName = 'WelcomeSwiper'
