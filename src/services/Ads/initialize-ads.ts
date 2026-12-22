import { MobileAds } from 'yandex-mobile-ads'

export async function initializeAds() {
	// The app does not need user location for ads
	MobileAds.setLocationConsent(false)
	await MobileAds.initialize()
}
