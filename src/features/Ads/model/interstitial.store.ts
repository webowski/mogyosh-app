import { format } from 'date-fns'
import { createMMKV } from 'react-native-mmkv'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { createZustandStorage } from '@/shared/lib/mmkv'

const EXITS_BETWEEN_ADS = 10
// const EXITS_BETWEEN_ADS = 1
const MINIMUM_INTERVAL_MS = 15 * 60 * 1000
// const MINIMUM_INTERVAL_MS = 0
const DAILY_LIMIT = 3
// const DAILY_LIMIT = 100

interface InterstitialState {
	exitCount: number
	lastShownAt: number
	lastShownDate: string
	shownTodayCount: number
	registerExit: () => void
	markShown: () => void
}

const getToday = () => format(new Date(), 'yyyy-MM-dd')

const interstitialMMKV = createMMKV({ id: 'interstitial-storage' })

export const useInterstitialStore = create<InterstitialState>()(
	persist(
		(set) => ({
			exitCount: 0,
			lastShownAt: 0,
			lastShownDate: '',
			shownTodayCount: 0,
			registerExit: () => set((state) => ({ exitCount: state.exitCount + 1 })),
			markShown: () =>
				set((state) => ({
					exitCount: 0,
					lastShownAt: Date.now(),
					lastShownDate: getToday(),
					shownTodayCount:
						state.lastShownDate === getToday() ? state.shownTodayCount + 1 : 1
				}))
		}),
		{
			name: 'interstitial-storage',
			storage: createJSONStorage(() => createZustandStorage(interstitialMMKV))
		}
	)
)

export function canShowInterstitial() {
	const { exitCount, lastShownAt, lastShownDate, shownTodayCount } =
		useInterstitialStore.getState()

	const isDailyLimitReached =
		lastShownDate === getToday() && shownTodayCount >= DAILY_LIMIT

	return (
		exitCount >= EXITS_BETWEEN_ADS &&
		Date.now() - lastShownAt >= MINIMUM_INTERVAL_MS &&
		!isDailyLimitReached
	)
}
