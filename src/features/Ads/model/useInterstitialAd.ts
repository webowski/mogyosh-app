import { usePathname } from 'expo-router'
import { useEffect, useRef } from 'react'
import { KeyboardController } from 'react-native-keyboard-controller'

import { interstitialAdService } from '@/features/Ads/model/interstitial-ad'
import { useSubscription } from '@/features/Premium/model/useSubscription'
import type { InterstitialAdService } from '@/shared/domain/ads'
import { canShowInterstitial, useInterstitialStore } from './interstitial.store'

const COUNTED_PATHNAMES = new Set([
	'/',
	'/allTasks',
	'/task',
	'/scheme',
	'/calendar',
	'/progress',
	'/motivation'
])

export function useInterstitialAd(
	adService: InterstitialAdService = interstitialAdService
) {
	const pathname = usePathname()
	const previousPathname = useRef(pathname)
	const { isPremium, isLoading } = useSubscription()
	const isEnabled = !isPremium && !isLoading

	useEffect(() => {
		if (isEnabled) adService.preload()
	}, [isEnabled, adService])

	useEffect(() => {
		const isSpecificScreenExit =
			previousPathname.current !== pathname &&
			COUNTED_PATHNAMES.has(previousPathname.current)
		previousPathname.current = pathname

		if (!isSpecificScreenExit || !isEnabled) return

		const { registerExit, markShown } = useInterstitialStore.getState()
		registerExit()

		if (!canShowInterstitial()) return

		KeyboardController.dismiss()
		adService.show().then((isShown) => {
			if (isShown) markShown()
		})
	}, [pathname, isEnabled, adService])
}
