import { StyleSheet } from 'react-native-unistyles'
import { STATIC_COLORS } from './themes'

export const STYLE_VARS = {
	sidePadding_2xs: 8,
	sidePadding_xs: 10,
	sidePadding_sm: 12,
	sidePadding: 20,
	sidePadding_xl: 28,
	inputPadding: 16,
	insetPlus: 10,
	radius_sm: 5,
	radius_md: 8,
	radius_lg: 12,
	radius_xl: 16,
	radius_2xl: 24,
	radius_3xl: 32,
	navPanelUnderlap: 32 + 10,

	// всё что относится к открытию клавиатуры телефона
	editorToolbarHeight: 48,

	checkedOpacity: 0.42,

	duration: {
		md: 120
	}
} as const

export const commonStyles = StyleSheet.create((theme, rt) => ({
	scene: {
		backgroundColor: theme.colors.surfaceDeep
	},

	mainArea: {
		flex: 1,
		paddingHorizontal: STYLE_VARS.sidePadding,
		paddingTop: STYLE_VARS.sidePadding,
		paddingBottom: STYLE_VARS.sidePadding + STYLE_VARS.navPanelUnderlap,
		gap: 6
	},

	mainArea_task: { backgroundColor: theme.colors.surfaceSubtle },

	box: {
		paddingHorizontal: STYLE_VARS.sidePadding,
		paddingTop: STYLE_VARS.sidePadding,
		paddingBottom: STYLE_VARS.sidePadding
	},

	Header: {
		backgroundColor: theme.colors.surfaceClosest,
		paddingHorizontal: STYLE_VARS.sidePadding,
		paddingTop: STYLE_VARS.insetPlus,
		paddingBottom: 14,
		boxShadow: theme.colors.shadeHeader
	},
	headerTitle: {
		fontSize: 16,
		fontWeight: '700',
		lineHeight: 16 * 1.2,
		letterSpacing: 16 * -0.01,
		color: theme.colors.major
	},
	headerSubtitle: {
		fontSize: 15,
		lineHeight: 15 * 1.2,
		letterSpacing: 15 * -0.01,
		color: theme.colors.mutedTextStrong,
		marginBottom: 2
	},

	sectionHeader: {
		paddingTop: 5,
		paddingBottom: 3
	},

	screen: {
		flex: 1,
		paddingHorizontal: 16,
		paddingTop: rt.insets.top + 8,
		paddingBottom: rt.insets.bottom + 8
	},

	rowBetween: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center'
	},

	center: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center'
	},

	SystemContentMessage: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		padding: STYLE_VARS.sidePadding,
		backgroundColor: theme.colors.primary
	},
	SystemContentMessage__heading: {
		marginBottom: 2,
		fontSize: 24 * rt.fontScale,
		lineHeight: 24 * rt.fontScale * 1.45,
		fontWeight: '600',
		// color: theme.colors.mutedTextStrong,
		color: STATIC_COLORS.white,
		textAlign: 'center'
	},
	SystemContentMessage__text: {
		fontSize: 18 * rt.fontScale,
		lineHeight: 18 * rt.fontScale * 1.3,
		// color: theme.colors.mutedTextStrong,
		color: STATIC_COLORS.white,
		textAlign: 'center'
	}
}))

export const staticStyles = {
	ScrollBox: {
		flex: 1,
		// marginBottom: STYLE_VARS.navPanelUnderlap,
		paddingBottom: STYLE_VARS.navPanelUnderlap
	},
	ScrollBox__inner: {
		flexGrow: 1,
		flexShrink: 0,
		paddingHorizontal: STYLE_VARS.sidePadding,
		paddingTop: STYLE_VARS.sidePadding,
		paddingBottom: STYLE_VARS.sidePadding,
		gap: 4
	}
}

export const debugStyles = StyleSheet.create((theme) => ({
	Container: {
		flex: 1,
		padding: theme.spacing.md
	},
	Row: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: theme.spacing.sm,
		paddingVertical: 100
	},
	Row__text: {
		color: theme.colors.major
	}
}))
