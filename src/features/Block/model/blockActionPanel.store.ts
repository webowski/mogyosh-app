import { create } from 'zustand'

interface BlockActionPanelStore {
	isOpen: boolean
	open: () => void
	close: () => void
}

export const useBlockActionPanelStore = create<BlockActionPanelStore>(
	(set) => ({
		isOpen: false,
		open: () => set({ isOpen: true }),
		close: () => set({ isOpen: false })
	})
)
