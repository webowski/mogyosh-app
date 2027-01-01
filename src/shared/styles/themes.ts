import { Platform } from 'react-native'
import { createMMKV } from 'react-native-mmkv'
import {
	StyleSheet,
	UnistylesThemes,
	UnistylesRuntime as rt
} from 'react-native-unistyles'

export const Fonts = Platform.select({
	ios: {
		/** iOS `UIFontDescriptorSystemDesignDefault` */
		sans: 'system-ui',
		/** iOS `UIFontDescriptorSystemDesignSerif` */
		serif: 'ui-serif',
		/** iOS `UIFontDescriptorSystemDesignRounded` */
		rounded: 'ui-rounded',
		/** iOS `UIFontDescriptorSystemDesignMonospaced` */
		mono: 'ui-monospace'
	},
	default: {
		sans: 'normal',
		serif: 'serif',
		rounded: 'normal',
		mono: 'monospace'
	},
	web: {
		// sans: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI Variable Display", "Segoe UI", Helvetica, "Apple Color Emoji", "Noto Sans Arabic", "Noto Sans Hebrew", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol"',
		// sans: "'Spline Sans', 'SF Pro', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
		sans: 'Ubuntu, sans-serif',
		serif: "Georgia, 'Times New Roman', serif",
		rounded:
			"'Ubuntu', 'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
		mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace"
	}
})

export const STATIC_COLORS = {
	transparent: 'transparent',
	white: 'hsl(0, 0%, 100%)',
	black: 'hsl(0, 0%, 0%)'
} as const

export const lightTheme = {
	colors: {
		brandSubtlest: 'hsl(225, 100%, 97%)',

		// text
		primaryStronger: 'hsl(225, 60%, 55%)',
		primary: 'hsl(225, 100%, 70%)',
		primarySubtle: 'hsl(225, 100%, 75%)',
		primarySubtler: 'hsl(225, 100%, 92%)',
		primarySubtlest: 'hsl(225, 100%, 92%)',

		major: 'hsl(224, 20%, 29%)',
		minor: 'hsl(225, 22%, 55%)', // Secondary text (subtitles, placeholders, icons)

		mutedTextStrong: 'hsl(225, 28%, 68%)',
		mutedText: 'hsl(225, 36%, 75%)',
		mutedSubtleText: 'hsl(225, 36%, 82%)',
		mutedSubtlerText: 'hsl(225, 36%, 87%)',
		mutedSubtlestText: 'hsl(225, 37%, 93%)',

		mutedSubtleFill: 'hsl(225, 37%, 82%)',
		mutedSubtlerFill: 'hsl(225, 37%, 87%)',
		mutedSubtlestFill: 'hsl(225, 37%, 94%)',

		buttonText: 'hsl(0, 0%, 100%)',

		success: 'hsl(160, 70%, 50%)',
		successSubtle: 'hsl(160, 70%, 70%)',
		successSubtler: 'hsl(160, 70%, 82.5%)',
		successSubtlest: 'hsl(160, 70%, 98.5%)',

		successSurface: 'hsl(160, 70%, 98.5%)',

		danger: 'hsl(355, 100%, 75%)',

		dangerFill: 'hsl(355, 100%, 94%)',

		inverse: 'hsl(0, 0%, 100%)',
		currentFill: 'hsl(225, 100%, 92%)',
		currentText: 'hsl(225, 100%, 70%)',
		selectedFill: 'hsl(225, 100%, 70%)',
		selectedText: 'hsl(0, 0%, 100%)',

		surface: 'hsl(0, 0%, 100%)',
		surfaceSubtle: 'hsl(225, 36%, 98.75%)',
		surfaceSubtler: 'hsl(225, 36%, 97%)',

		// surfaceDeep: 'hsl(220, 23%, 98%)',
		surfaceDeep: 'hsl(216, 46%, 98%)',
		surfaceDeeper: 'hsl(216, 46%, 96%)',

		surfaceClosest: 'hsl(0, 0%, 100%)',

		border: 'hsl(225, 35%, 79%)',
		borderSubtle: 'hsl(225, 35%, 90%)',
		borderSubtler: 'hsl(225, 35%, 93%)',
		borderSubtlest: 'hsl(225, 37%, 95.5%)',

		// table
		thFill: 'hsl(224, 37%, 93%)',
		thText: 'hsl(225, 28%, 68%)',

		ripple: 'rgba(99,125,255,0.15)',
		rippleSubtle: 'rgba(255,255,255,0.35)',

		// shadeHeader: '0 0px 6px hsla(225, 74%, 40%, .14)',
		shadeHeader: '0 0px 6px hsla(225, 74%, 40%, .22)',
		shadeDrawer: '0 0px 40px hsla(225, 74%, 40%, .55)',
		// shadeNavPanelWrap: '0 -1px 32px hsla(225, 74%, 40%, .085)',
		shadeNavPanelWrap: '0 -1px 32px hsla(225, 74%, 40%, .09)',
		// shadeNavPanel: '0 0px 4px hsla(225, 74%, 40%, .10)',
		shadeNavPanel: '0 0px 4px hsla(225, 74%, 40%, .12)',
		// shadeActionSheet: '0 0px 20px hsla(225, 74%, 40%, .12)',
		shadeActionSheet: '0 0px 20px hsla(225, 74%, 40%, .18)',

		shadeCard: '0px 2px 4px hsla(225, 74%, 40%, .09)',
		shadeBlockBox: '0px 1px 3px hsla(225, 74%, 40%, .18)',

		shadeToggleThumb: '0px 2px 4px rgba(0, 0, 0, 0.18)',

		shadeButton: '0px 5px 10px rgba(26, 35, 126, 0.16)',
		shadeButtonSecondary: '0px 4px 9px rgba(0, 0, 0, 0.06)',

		shadeToolbar: '0px 0px 10px rgba(0, 0, 0, 0.18)',
		shadeButtonIndicator: '0 0px 0px 3px hsla(225, 74%, 40%, .09)',

		gradient: [
			'hsl(225, 100%, 75%)',
			'hsl(225, 100%, 70%)',
			'hsl(225, 60%, 55%)'
		],
		gradientSecondary: [
			'hsl(220, 20%, 94%)',
			'hsl(222, 16%, 90%)',
			'hsl(225, 14%, 84%)'
		]
	},
	spacing: {
		xs: 4,
		sm: 8,
		md: 16,
		lg: 24,
		xl: 32
	},
	fontSize: {
		xxs: rt.fontScale * 12,
		xs: rt.fontScale * 13,
		sm: rt.fontScale * 14,
		md: rt.fontScale * 15,
		lg: rt.fontScale * 16,
		xl: rt.fontScale * 18
	},
	statusBarColor: 'dark'
} as const

export const darkTheme = {
	colors: {
		...lightTheme.colors,

		brandSubtlest: 'hsl(225, 80%, 12%)',

		// text
		primaryStronger: 'hsl(225, 100%, 78%)',
		primary: 'hsl(225, 100%, 72%)',
		primarySubtle: 'hsl(225, 62%, 54%)',
		primarySubtler: 'hsl(225, 48%, 38%)',
		primarySubtlest: 'hsl(225, 31%, 16%)',

		major: 'hsl(220, 10%, 94%)',
		minor: 'hsl(220, 11%, 71%)',

		mutedTextStrong: 'hsl(216, 7%, 71%)',
		mutedText: 'hsl(225, 15%, 62%)',
		mutedSubtleText: 'hsl(225, 15%, 55%)',
		mutedSubtlerText: 'hsl(225, 15%, 48%)',
		mutedSubtlestText: 'hsl(225, 15%, 42%)',

		mutedSubtleFill: 'hsl(225, 15%, 40%)',
		mutedSubtlerFill: 'hsl(225, 15%, 24%)',
		mutedSubtlestFill: 'hsl(225, 15%, 18%)',

		buttonText: 'hsl(0, 0%, 100%)',

		success: 'hsl(160, 92%, 40%)',

		successSurface: 'hsl(160, 6%, 12%)',

		danger: 'hsl(355, 85%, 68%)',

		inverse: 'hsl(0, 0%, 8%)',

		// calendar
		currentFill: 'hsl(225, 48%, 38%)',
		currentText: 'hsl(225, 100%, 72%)',
		selectedFill: 'hsl(225, 100%, 65%)',
		selectedText: 'hsl(0, 0%, 100%)',

		surfaceDeep: 'hsl(220, 6%, 7.5%)',

		surface: 'hsl(220, 6%, 12%)',
		surfaceSubtle: 'hsl(220, 6%, 10.5%)',

		surfaceClosest: 'hsl(220, 6%, 12%)',

		border: 'hsl(225, 15%, 24%)',
		borderSubtle: 'hsl(225, 15%, 19%)',
		borderSubtlest: 'hsl(225, 20%, 16%)',

		// table
		thFill: 'hsl(225, 20%, 16%)',
		thText: 'hsl(225, 20%, 65%)',

		ripple: 'rgba(120, 140, 255, 0.18)',
		rippleSubtle: 'rgba(255,255,255,0.08)',

		shadeHeader: '0 0px 6px hsla(0, 0%, 0%, .10)',
		shadeDrawer: '0 0px 40px hsla(0, 0%, 0%, .30)',
		shadeNavPanelWrap: '0 0px 32px hsla(0, 0%, 0%, .085)',
		shadeNavPanel: '0 0px 4px hsla(0, 0%, 0%, .10)',
		shadeActionSheet: '0 0px 20px hsla(0, 0%, 0%, .12)',

		shadeCard: '0px 2px 4px hsla(225, 0%, 0%, .12)',

		shadeToggleThumb: '0px 2px 4px rgba(0, 0, 0, 0.18)',
		shadeButton: '0px 5px 10px rgba(26, 35, 126, 0.16)',
		shadeButtonSecondary: '0px 4px 10px rgba(0, 0, 0, 0.28)',
		shadeButtonIndicator: '0 0px 0px 3px hsla(225, 74%, 40%, .09)',

		gradient: [
			'hsl(225, 100%, 68%)',
			'hsl(225, 100%, 62%)',
			'hsl(225, 90%, 52%)'
		],
		gradientSecondary: [
			'hsl(220, 12%, 26%)',
			'hsl(220, 10%, 20%)',
			'hsl(220, 9%, 15%)'
		]
	},
	fontSize: lightTheme.fontSize,
	spacing: lightTheme.spacing,
	statusBarColor: 'light'
} as const

export const themes = {
	light: lightTheme,
	dark: darkTheme
}

// const breakpoints = {
// 	xs: 0,
// 	sm: 300,
// 	md: 500,
// 	lg: 800,
// 	xl: 1200
// } as const

// type AppBreakpoints = typeof breakpoints
type Themes = typeof themes

declare module 'react-native-unistyles' {
	// eslint-disable-next-line @typescript-eslint/no-empty-object-type
	export interface UnistylesThemes extends Themes {}
	// export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
	settings: {
		initialTheme: () => {
			const storage = createMMKV({ id: 'settings-storage' })
			return (
				(storage.getString('currentTheme') as keyof UnistylesThemes) ?? 'light'
			)
		}
	},
	// breakpoints,
	themes: themes
})
