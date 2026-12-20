import { useTranslation } from 'react-i18next'
import { Text, View, useWindowDimensions } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import type { WelcomeSlideData } from '../welcome.constants'

interface WelcomeSlideProps {
	slide: WelcomeSlideData
}

export function WelcomeSlide({ slide }: WelcomeSlideProps) {
	const { width } = useWindowDimensions()
	const { t } = useTranslation('content')

	return (
		<View style={[styles.WelcomeSlide, { width }]}>
			<Text style={styles.WelcomeSlide__title}>{t(slide.titleKey)}</Text>
			<Text style={styles.WelcomeSlide__description}>
				{t(slide.descriptionKey)}
			</Text>
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	WelcomeSlide: {
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: theme.spacing.lg
	},
	WelcomeSlide__image: {
		width: '100%',
		height: 280,
		marginBottom: theme.spacing.xl
	},
	WelcomeSlide__title: {
		fontSize: 24,
		fontWeight: '700' as const,
		textAlign: 'center',
		marginBottom: theme.spacing.sm
	},
	WelcomeSlide__description: {
		fontSize: 18,
		textAlign: 'center',
		color: theme.colors.mutedText
	}
}))
