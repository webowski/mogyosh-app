import * as Linking from 'expo-linking'
import { useEffect } from 'react'
import { Alert } from 'react-native'

import {
	createSessionFromUrl,
	getSession,
	signInWithEmail,
	signInWithGoogle,
	signInWithYandex,
	signOut
} from '@/shared/api/auth'
import { supabaseClient } from '@/shared/api/supabaseClient'
import {
	type AuthErrorKind,
	getAuthErrorKind
} from '@/shared/lib/getAuthErrorKind'
import { useAuthStore } from './auth.store'

async function performAuthSessionRefresh() {
	try {
		// 1. Читаем сессию из storage (не бросает AuthSessionMissingError)
		const currentSession = await getSession()

		if (!currentSession) {
			// Нет сессии — нормальное состояние для незалогиненного пользователя
			useAuthStore.setState({ session: null, errorKind: null })
			return
		}

		// 2. Сессия есть — пробуем обновить токен
		const { data, error } = await supabaseClient.auth.refreshSession()

		if (error) {
			// Сессия была в storage, но refresh не удался (истекла / отозвана)
			useAuthStore.setState({
				session: null,
				errorKind: getAuthErrorKind(error)
			})
			return
		}

		console.log('SESSION', data.session?.user?.email)
		useAuthStore.setState({ session: data.session, errorKind: null })
	} catch (error) {
		useAuthStore.setState({ session: null, errorKind: getAuthErrorKind(error) })
	} finally {
		useAuthStore.setState({ isLoading: false })
	}
}

let authSessionRefreshPromise: Promise<void> | null = null

function refreshAuthSession() {
	if (!authSessionRefreshPromise) {
		authSessionRefreshPromise = performAuthSessionRefresh().finally(() => {
			authSessionRefreshPromise = null
		})
	}
	return authSessionRefreshPromise
}

// Must be called exactly once, in the root layout
export function useAuthBootstrap() {
	useEffect(() => {
		refreshAuthSession()

		const {
			data: { subscription }
		} = supabaseClient.auth.onAuthStateChange((_event, nextSession) => {
			useAuthStore.setState({ session: nextSession, isLoading: false })
		})

		return () => {
			subscription.unsubscribe()
		}
	}, [])

	// Deep link (magic link / OAuth callback)
	useEffect(() => {
		const isAuthCallbackUrl = (url: string) => {
			// Ignore expo-development-client and similar launch URLs
			if (url.includes('expo-development-client')) {
				return false
			}
			// Only process URLs that look like OAuth / magic-link callbacks
			return (
				url.includes('access_token=') ||
				url.includes('refresh_token=') ||
				url.includes('code=') ||
				url.includes('error=')
			)
		}

		const handleUrl = async (url: string | null) => {
			if (!url || !isAuthCallbackUrl(url)) return

			try {
				await createSessionFromUrl(url)
			} catch (error) {
				Alert.alert(
					'Deep link auth error',
					String(error instanceof Error ? error.message : error)
				)
				useAuthStore.setState({ errorKind: getAuthErrorKind(error) })
			}
		}

		Linking.getInitialURL().then(handleUrl)

		const subscription = Linking.addEventListener('url', (event) => {
			handleUrl(event.url)
		})

		return () => subscription.remove()
	}, [])
}

export function useAuth() {
	const session = useAuthStore((state) => state.session)
	const isLoading = useAuthStore((state) => state.isLoading)
	const errorKind = useAuthStore((state) => state.errorKind)

	const setErrorKind = (nextErrorKind: AuthErrorKind | null) => {
		useAuthStore.setState({ errorKind: nextErrorKind })
	}

	const loginWithEmail = async (email: string) => {
		setErrorKind(null)
		try {
			await signInWithEmail(email)
		} catch (error) {
			setErrorKind(getAuthErrorKind(error))
			throw error
		}
	}

	const loginWithGoogle = async () => {
		setErrorKind(null)
		try {
			await signInWithGoogle()
		} catch (error) {
			setErrorKind(getAuthErrorKind(error))
			throw error
		}
	}

	const loginWithYandex = async () => {
		setErrorKind(null)
		try {
			await signInWithYandex()
		} catch (error) {
			console.log('YANDEX AUTH ERROR:', error)
			Alert.alert(
				'Yandex auth error',
				String(error instanceof Error ? error.message : error)
			)
			setErrorKind(getAuthErrorKind(error))
			throw error
		}
	}

	const logout = async () => {
		await signOut()
		useAuthStore.setState({ session: null })
	}

	return {
		session,
		isLoading,
		isAuthenticated: !!session,
		errorKind,
		loginWithEmail,
		loginWithGoogle,
		loginWithYandex,
		logout,
		refreshSession: refreshAuthSession
	}
}
