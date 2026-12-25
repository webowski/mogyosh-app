export interface InterstitialAdService {
	preload: () => Promise<void>
	// Resolves to true if the ad was shown
	show: () => Promise<boolean>
}
