import { STYLE_VARS } from '@/shared/styles/common'
import { StyleSheet } from 'react-native-unistyles'

export const SUBITEM_VARS = {
	actionWidth: 58
} as const

export const blockStyles = StyleSheet.create((theme, rt) => ({
	Block: {
		paddingBottom: 2,
		position: 'relative'
	},

	Block__journaled: {
		position: 'absolute',
		top: 10,
		bottom: 0,
		right: STYLE_VARS.sidePadding * -1,
		// right: STYLE_VARS.sidePadding * -0.7,
		alignSelf: 'center',
		// marginTop: 'auto',
		zIndex: 100,
		width: 4,
		height: 14,
		// height: 6,
		borderTopLeftRadius: 4,
		borderBottomLeftRadius: 4,
		// borderRadius: 4,
		// backgroundColor: theme.colors.success
		// boxShadow: `0 0 0 6px ${theme.colors.success}`,
		backgroundColor: theme.colors.primarySubtle
		// backgroundColor: theme.colors.mutedSubtlerFill
	},

	Paragraph: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		gap: 8,
		paddingVertical: 4
	},

	Bulleted: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		gap: 8,
		paddingVertical: 4
	},
	Bulleted__marker: {
		width: 16,
		textAlign: 'center',
		paddingTop: 1,
		fontSize: 28,
		lineHeight: 28,
		color: theme.colors.major,
		fontWeight: '500' as const
	},

	Ordered: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		gap: 8,
		paddingVertical: 4
	},
	Ordered__marker: {
		width: 16,
		textAlign: 'right',
		paddingTop: 4,
		color: theme.colors.major,
		fontSize: 16,
		lineHeight: 22,
		fontWeight: '500' as const
	},

	Expandible: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		gap: 8,
		paddingVertical: 6
	},

	Expandible__button: { marginTop: 5 },

	Penoblok: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		backgroundColor: theme.colors.surface,
		borderWidth: 1,
		borderColor:
			rt.themeName === 'light' ? theme.colors.borderSubtlest : 'transparent',
		borderRadius: 6
	},

	Timer__body: {
		flex: 1,
		flexDirection: 'row',
		justifyContent: 'space-between',
		gap: 0,
		paddingHorizontal: 12,
		paddingVertical: 8
	},

	Timer__label: {
		fontSize: 16,
		fontWeight: '500',
		color: theme.colors.major
	},

	Timer__time: {
		fontSize: 17,
		fontWeight: '400',
		color: theme.colors.minor,
		fontVariantNumeric: 'tabular-nums'
	},

	Timer__actions: {
		minHeight: 52,
		width: SUBITEM_VARS.actionWidth,
		padding: 8,
		borderLeftWidth: 1,
		borderColor: theme.colors.borderSubtlest,
		justifyContent: 'center',
		alignItems: 'center',
		alignSelf: 'stretch'
	},

	Stopwatch__body: {
		flex: 1,
		gap: 0,
		flexDirection: 'row',
		justifyContent: 'space-between',
		paddingHorizontal: 12,
		paddingVertical: 8
	},

	Stopwatch__label: {
		fontSize: 16,
		fontWeight: '500',
		color: theme.colors.major
	},

	Stopwatch__time: {
		fontSize: 17,
		fontWeight: '400',
		color: theme.colors.minor,
		fontVariantNumeric: 'tabular-nums'
	},

	Stopwatch__actions: {
		minHeight: 52,
		width: SUBITEM_VARS.actionWidth,
		padding: 8,
		borderLeftWidth: 1,
		borderColor: theme.colors.borderSubtlest,
		justifyContent: 'center',
		alignItems: 'center',
		alignSelf: 'stretch'
	},

	// Timer: {
	// 	flexDirection: 'row',
	// 	alignItems: 'center',
	// 	gap: 10,
	// 	backgroundColor: theme.colors.surface,
	// 	borderRadius: 6,
	// 	borderWidth: 1,
	// 	borderColor: theme.colors.borderSubtlest
	// },

	// Timer__body: {
	// 	flex: 1,
	// 	gap: 0,
	// 	flexDirection: 'row',
	// 	justifyContent: 'space-between',
	// 	paddingHorizontal: 12,
	// 	paddingVertical: 8
	// },

	// Timer__label: {
	// 	fontSize: 16,
	// 	fontWeight: '500',
	// 	color: theme.colors.major
	// },

	// Timer__actions: {
	// 	minHeight: 52,
	// 	width: SUBITEM_VARS.actionWidth,
	// 	padding: 8,
	// 	borderLeftWidth: 1,
	// 	borderColor: theme.colors.borderSubtlest,
	// 	justifyContent: 'center',
	// 	alignItems: 'center',
	// 	alignSelf: 'stretch'
	// },

	CounterSet: {
		flexDirection: 'row',
		gap: 14
	},
	Counter: {
		flexDirection: 'column',
		// gap: 2,
		alignItems: 'center'
	},
	Counter__value: {
		fontSize: 17 * rt.fontScale,
		lineHeight: 17 * rt.fontScale,
		fontWeight: '400',
		color: theme.colors.minor,
		fontVariantNumeric: 'tabular-nums'
	},
	Counter__units: {
		fontSize: 13,
		fontWeight: '400',
		color: theme.colors.mutedText
	},

	Counter__valueInput: {
		padding: 0,
		margin: 0
	},

	text: {
		flex: 1,
		fontSize: 16,
		fontWeight: '500' as const,
		color: theme.colors.major
	},

	heading: (headingFontSize: number) => ({
		flex: 1,
		fontSize: headingFontSize,
		fontWeight: '700' as const,
		color: theme.colors.major
	}),

	Block__checkbox: {
		marginTop: 3
	},

	Image: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		gap: 8,
		paddingVertical: 4
	},
	Image__editor: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		minHeight: 72,
		paddingHorizontal: 12,
		paddingVertical: 10,
		backgroundColor: theme.colors.surface,
		borderWidth: 1,
		borderColor:
			rt.themeName === 'light' ? theme.colors.borderSubtlest : 'transparent',
		borderRadius: 6,
		borderStyle: 'dashed'
	},
	Image__urlInput: {
		flex: 1,
		padding: 0,
		margin: 0,
		fontSize: 15,
		fontWeight: '400',
		color: theme.colors.major
	},
	Image__preview: {
		flex: 1,
		overflow: 'hidden',
		borderRadius: 6,
		backgroundColor: theme.colors.surface
	},
	Image__media: {
		width: '100%',
		aspectRatio: 16 / 9,
		borderRadius: 6
	},
	Image__editorColumn: {
		flex: 1,
		gap: 8
	},
	Image__actions: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8
	},
	Image__actionButton: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
		paddingHorizontal: 10,
		paddingVertical: 8,
		borderRadius: 6,
		backgroundColor: theme.colors.surface,
		borderWidth: 1,
		borderColor:
			rt.themeName === 'light' ? theme.colors.borderSubtlest : 'transparent'
	},
	Image__actionLabel: {
		fontSize: 13,
		fontWeight: '500',
		color: theme.colors.major
	},
	Image__statusText: {
		fontSize: 14,
		fontWeight: '500',
		color: theme.colors.minor
	},
	Image__fullscreen: {
		flex: 1
	},
	Image__fullscreenMedia: {
		flex: 1
	},
	Image__fullscreenClose: {
		position: 'absolute',
		top: 48,
		right: 16,
		width: 40,
		height: 40,
		borderRadius: 20,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 'rgba(0, 0, 0, 0.5)'
	},

	Link: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		gap: 8,
		paddingVertical: 4
	},
	Link__editor: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		minHeight: 44,
		paddingHorizontal: 12,
		paddingVertical: 8,
		backgroundColor: theme.colors.surface,
		borderWidth: 1,
		borderColor:
			rt.themeName === 'light' ? theme.colors.borderSubtlest : 'transparent',
		borderRadius: 6,
		borderStyle: 'dashed'
	},
	Link__urlInput: {
		flex: 1,
		padding: 0,
		margin: 0,
		fontSize: 15,
		fontWeight: '400',
		color: theme.colors.major
	},
	Link__card: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
		paddingHorizontal: 12,
		paddingVertical: 10,
		backgroundColor: theme.colors.surface,
		borderWidth: 1,
		borderColor:
			rt.themeName === 'light' ? theme.colors.borderSubtlest : 'transparent',
		borderRadius: 6
	},
	Link__info: {
		// flex: 1,
		// flexDirection: 'row',
		// gap: 5
		lineHeight: 22
	},
	Link__favicon: {
		width: 20,
		height: 20,
		borderRadius: 4,
		transform: [{ translateY: 4 }]
	},
	Link__title: {
		fontWeight: '500',
		color: theme.colors.major
	},
	Link__site: {
		fontWeight: '400',
		color: theme.colors.mutedText
	},
	Link__url: {
		flex: 1,
		paddingVertical: 4,
		fontSize: 16,
		fontWeight: '400',
		color: theme.colors.primary,
		textDecorationLine: 'underline'
	}
}))
