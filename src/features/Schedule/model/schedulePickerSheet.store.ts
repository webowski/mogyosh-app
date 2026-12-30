import { create } from 'zustand'

import type { TaskId } from '@/shared/domain/ids'
import type { ScheduleData } from '@/shared/domain/task'

type SchedulePickerSheetPayload = {
	taskId: TaskId
	title: string
	scheduleData: ScheduleData | null
}

type SchedulePickerSheetStore = {
	payload: SchedulePickerSheetPayload | null
	open: (payload: SchedulePickerSheetPayload) => void
	close: () => void
}

export const useSchedulePickerSheetStore = create<SchedulePickerSheetStore>(
	(set) => ({
		payload: null,
		open: (payload) => set({ payload }),
		close: () => set({ payload: null })
	})
)
