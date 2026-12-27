import { create } from 'zustand'

import type { TaskId } from '@/shared/domain/ids'

type RenameTaskSheetPayload = {
	taskId: TaskId
	title: string
}

type RenameTaskSheetStore = {
	payload: RenameTaskSheetPayload | null
	open: (payload: RenameTaskSheetPayload) => void
	close: () => void
}

export const useRenameTaskSheetStore = create<RenameTaskSheetStore>((set) => ({
	payload: null,
	open: (payload) => set({ payload }),
	close: () => set({ payload: null })
}))
