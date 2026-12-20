import { createMMKV } from 'react-native-mmkv'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { createZustandStorage } from '@/shared/lib/mmkv'

interface WelcomeState {
	hasSeenWelcome: boolean
	setWelcomeCompleted: () => void
}

const welcomeMMKV = createMMKV({ id: 'welcome-storage' })
const welcomeZustandStorage = createZustandStorage(welcomeMMKV)

export const useWelcomeStore = create<WelcomeState>()(
	persist(
		(set) => ({
			hasSeenWelcome: false,
			setWelcomeCompleted: () => set({ hasSeenWelcome: true })
		}),
		{
			name: 'welcome-storage',
			storage: createJSONStorage(() => welcomeZustandStorage)
		}
	)
)
