import { StyleSheet } from 'react-native-unistyles'

export const TEXT_VARS = {
	h1: 27,
	h2: 24,
	h3: 21,
	h4: 18,
	h5: 12,
	sm: 14
}

export const textStyles = StyleSheet.create((theme, rt) => ({
	heading1: {
		fontSize: rt.fontScale * TEXT_VARS.h1,
		fontWeight: '700',
		color: theme.colors.major,
		letterSpacing: -0.5
	},

	heading2: {
		fontSize: rt.fontScale * TEXT_VARS.h2,
		fontWeight: '600',
		color: theme.colors.major
	},

	heading3: {
		fontSize: rt.fontScale * TEXT_VARS.h3,
		fontWeight: '600',
		color: theme.colors.major
	},

	heading4: {
		fontSize: rt.fontScale * TEXT_VARS.h4,
		lineHeight: TEXT_VARS.h4 * 1.2,
		letterSpacing: TEXT_VARS.h4 * 0.01,
		fontWeight: '600',
		color: theme.colors.major
	},

	heading5: {
		textTransform: 'uppercase',
		fontWeight: '500',
		fontSize: TEXT_VARS.h5,
		lineHeight: TEXT_VARS.h5 * 1.2,
		letterSpacing: TEXT_VARS.h5 * 0.01,
		color: theme.colors.mutedText
	},

	p: {
		fontSize: rt.fontScale * 16,
		lineHeight: rt.fontScale * 16 * 1.35
	},
	p_lg: {
		fontSize: rt.fontScale * 18,
		lineHeight: rt.fontScale * 18 * 1.35
	},

	text_sm: {
		fontSize: 14
	},

	// text-align: center;
	// letter-spacing: -0.01em;
	// text-transform: uppercase;

	// color: #BDC6E0;

	label: {
		fontSize: 16,
		fontWeight: '600' as const,
		color: theme.colors.major
	},

	textLarge: {
		fontSize: rt.fontScale * 18,
		color: theme.colors.major
	},

	textMuted: {
		fontSize: rt.fontScale * 14
		// color: theme.colors.textSecondary
	},

	link: {
		color: theme.colors.primary
	}
}))

// default: {
// 	fontSize: 16,
// 	lineHeight: 24
// },
// text: {
// 	// color: theme.colors.text,
// 	variants: {
// 		size: {
// 			h1: { fontSize: rt.fontScale(32), fontWeight: '700' }
// 			// h2: { fontSize: rt.fontScale(24), fontWeight: '600' },
// 			// xl: { fontSize: rt.fontScale(20) },
// 			// lg: { fontSize: rt.fontScale(18) },
// 			// base: { fontSize: rt.fontScale(16) }
// 		},
// 		weight: {
// 			bold: { fontWeight: '700' },
// 			medium: { fontWeight: '500' }
// 		},
// 		color: {
// 			primary: { color: theme.colors.primary },
// 			muted: { color: theme.colors.textSecondary }
// 		}
// 	}
// }
