import type { InterstitialAd } from 'yandex-mobile-ads'
import { InterstitialAdLoader } from 'yandex-mobile-ads'

import type { InterstitialAdService } from '@/shared/domain/ads'

const AD_UNIT_ID = __DEV__
	? 'demo-interstitial-yandex'
	: process.env.EXPO_PUBLIC_YANDEX_INTERSTITIAL_AD_UNIT_ID

let loadedAd: InterstitialAd | null = null
let isLoading = false

async function preload() {
	if (!AD_UNIT_ID || loadedAd || isLoading) return
	isLoading = true

	try {
		const loader = await InterstitialAdLoader.create()
		loadedAd = await loader.loadAd({ adUnitId: AD_UNIT_ID })
	} catch (error) {
		if (__DEV__) console.warn('Yandex Interstitial load error:', error)
	} finally {
		isLoading = false
	}
}

function show() {
	const ad = loadedAd

	if (!ad) {
		preload()
		return Promise.resolve(false)
	}

	loadedAd = null

	return new Promise<boolean>((resolve) => {
		const handleFailure = (error?: unknown) => {
			if (__DEV__) console.warn('Yandex Interstitial show error:', error)
			preload()
			resolve(false)
		}

		ad.onAdShown = () => resolve(true)
		ad.onAdDismissed = () => preload()
		ad.onAdFailedToShow = handleFailure

		// The native module never resolves show() on success, so the result comes from events
		ad.show().catch(handleFailure)
	})
}

export const interstitialAdService: InterstitialAdService = { preload, show }
