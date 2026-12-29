import { create } from 'zustand'

import type { TaskId } from '@/shared/domain/ids'

export type RemoveFromScheduleSheetPayload = {
	taskId: TaskId
	title: string
	dateString: string
	hasSchedule: boolean
}

type RemoveFromScheduleSheetStore = {
	payload: RemoveFromScheduleSheetPayload | null
	open: (payload: RemoveFromScheduleSheetPayload) => void
	close: () => void
}

export const useRemoveFromScheduleSheetStore =
	create<RemoveFromScheduleSheetStore>((set) => ({
		payload: null,
		open: (payload) => set({ payload }),
		close: () => set({ payload: null })
	}))
