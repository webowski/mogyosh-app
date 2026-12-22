import { NavigationBar } from 'expo-navigation-bar'
import { Stack, usePathname } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, Platform, Text, View } from 'react-native'
import { useUnistyles } from 'react-native-unistyles'

import { useAuth, useAuthBootstrap } from '@/features/Auth/model/useAuth'
import Header from '@/features/Header/Header'
import { useNavStore } from '@/features/Navigation/model/navStore'
import { Providers } from '@/features/Providers'
import { useWelcomeStore } from '@/features/Welcome/model/welcome.store'
import { initializeAds } from '@/services/Ads/initialize-ads'
import { commonStyles } from '@/shared/styles/common'
import { STATIC_COLORS } from '@/shared/styles/themes'
import { Button } from '@/shared/ui/Button'
import * as Sentry from '@sentry/react-native'

Sentry.init({
	dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,

	// Adds more context data to events (IP address, cookies, user, etc.)
	// For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
	sendDefaultPii: false,

	// Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
	tracesSampleRate: 0.1,

	// Profiles a share of sampled traces. Adjust this value in production.
	profilesSampleRate: 0.1,

	// Enable Logs
	enableLogs: true,

	// Define how likely Replay events are sampled.
	// This sets the sample rate to be 10%. You may want this to be 100% while
	// in development and sample at a lower rate in production
	replaysSessionSampleRate: 0.05,

	// Define how likely Replay events are sampled when an error occurs.
	replaysOnErrorSampleRate: 1,
	integrations: [Sentry.mobileReplayIntegration()]

	// uncomment the line below to enable Spotlight (https://cli.sentry.dev/commands/local/)
	// spotlight: __DEV__,
})

SplashScreen.preventAutoHideAsync()
SplashScreen.setOptions({
	duration: 500,
	fade: true
})

// export const unstable_settings = {
// 	anchor: '(tabs)'
// }

export default Sentry.wrap(function RootLayout() {
	useAuthBootstrap()

	const { theme, rt } = useUnistyles()
	const { t } = useTranslation()
	const { isAuthenticated, isLoading, errorKind, refreshSession } = useAuth()
	const hasSeenWelcome = useWelcomeStore((state) => state.hasSeenWelcome)

	const pathname = usePathname()
	const updateRoutes = useNavStore((state) => state.updateRoutes)

	const [isRetrying, setIsRetrying] = useState(false)

	const handleRetry = async () => {
		if (isRetrying) return
		setIsRetrying(true)
		try {
			// Minimum delay so the spinner is always visible, even on instant failure
			await Promise.all([
				refreshSession(),
				new Promise((resolve) => setTimeout(resolve, 600))
			])
		} finally {
			setIsRetrying(false)
		}
	}

	useEffect(() => {
		updateRoutes(pathname)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [pathname])

	// Hide splash only after auth check is done
	useEffect(() => {
		if (!isLoading) {
			SplashScreen.hideAsync()
		}
	}, [isLoading])

	// Ads
	useEffect(() => {
		initializeAds()
	}, [])

	// Network / unknown error while checking session (before we know auth state)
	if (errorKind && !isAuthenticated && !isLoading) {
		return (
			<View style={commonStyles.SystemContentMessage}>
				<Text style={commonStyles.SystemContentMessage__heading}>
					{t(`error.${errorKind}.title`)}
				</Text>
				<Text
					style={[
						commonStyles.SystemContentMessage__text,
						{ marginBottom: 26 }
					]}
				>
					{t(`error.${errorKind}.description`)}
				</Text>
				<Button
					onPress={handleRetry}
					loading={isRetrying}
					variant='default'
					size='lg'
				>
					{t('error.Try again')}
				</Button>
			</View>
		)
	}

	return (
		<Providers>
			<StatusBar style={theme.statusBarColor} />

			{Platform.OS === 'android' && (
				<NavigationBar
					style={rt.themeName === 'light' ? 'dark' : 'light'}
					hidden={false}
				/>
			)}

			{/* Always render Stack — required by Expo Router on first render */}
			<Stack
				screenOptions={{
					contentStyle: {
						backgroundColor: theme.colors.surfaceDeep
					}
				}}
			>
				{/* Welcome: shown once, before everything else */}
				<Stack.Protected guard={!isLoading && !hasSeenWelcome}>
					<Stack.Screen name='welcome' options={{ headerShown: false }} />
				</Stack.Protected>

				{/* Only for logged-in users */}
				<Stack.Protected
					guard={!isLoading && hasSeenWelcome && isAuthenticated}
				>
					<Stack.Screen name='(tabs)' options={{ headerShown: false }} />
					<Stack.Screen
						name='about'
						options={{
							title: t('screen.About'),
							headerShown: true,
							header: (props) => <Header {...props} />
						}}
					/>
					<Stack.Screen
						name='help'
						options={{
							title: t('screen.Help'),
							headerShown: true,
							header: (props) => <Header {...props} />
						}}
					/>
					<Stack.Screen
						name='examples'
						options={{
							title: t('screen.Example tasks'),
							headerShown: true,
							header: (props) => <Header {...props} />
						}}
					/>
					<Stack.Screen
						name='account'
						options={{
							title: t('screen.Account'),
							headerShown: true,
							header: (props) => <Header {...props} />
						}}
					/>
					<Stack.Screen name='settings' options={{ headerShown: false }} />
				</Stack.Protected>

				{/* Only for guests */}
				{/* Also the fallback route while auth is loading (hidden by the overlay) */}
				{/* <Stack.Protected guard={isLoading || (hasSeenWelcome && !isAuthenticated)}> */}
				<Stack.Protected
					guard={!isLoading && hasSeenWelcome && !isAuthenticated}
				>
					<Stack.Screen name='(auth)/login' options={{ headerShown: false }} />
				</Stack.Protected>
			</Stack>

			{/* Optional overlay while auth is loading (splash already covers this) */}
			{isLoading && (
				<View
					pointerEvents='none'
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						justifyContent: 'center',
						alignItems: 'center',
						backgroundColor: theme.colors.primary
					}}
				>
					<ActivityIndicator color={STATIC_COLORS.white} size={32} />
				</View>
			)}
		</Providers>
	)
})
