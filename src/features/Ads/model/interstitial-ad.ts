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

async function show() {
	const ad = loadedAd

	if (!ad) {
		preload()
		return false
	}

	loadedAd = null
	ad.onAdDismissed = () => preload()
	ad.onAdFailedToShow = () => preload()

	try {
		await ad.show()
		return true
	} catch (error) {
		if (__DEV__) console.warn('Yandex Interstitial show error:', error)
		preload()
		return false
	}
}

export const interstitialAdService: InterstitialAdService = { preload, show }
