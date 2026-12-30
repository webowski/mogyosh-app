import { useEffect, useRef } from 'react'

import type { ScheduleData } from '@/shared/domain/task'
import { useSchedulePickerSheetStore } from '../model/schedulePickerSheet.store'
import { useDeleteSchedule } from '../model/useDeleteSchedule'
import { useUpsertSchedule } from '../model/useUpsertSchedule'
import {
	SchedulePickerSheet,
	type SchedulePickerSheetRef
} from './SchedulePickerSheet'

export function SchedulePickerHost() {
	const sheetRef = useRef<SchedulePickerSheetRef>(null)
	const payload = useSchedulePickerSheetStore((state) => state.payload)
	const close = useSchedulePickerSheetStore((state) => state.close)
	const upsertSchedule = useUpsertSchedule()
	const deleteSchedule = useDeleteSchedule()

	useEffect(() => {
		if (!payload) return

		sheetRef.current?.present(payload.scheduleData, payload.title)
	}, [payload])

	const handleConfirm = (data: ScheduleData | null) => {
		if (!payload) return

		if (data === null) {
			deleteSchedule.mutate(payload.taskId)
		} else {
			upsertSchedule.mutate({
				taskId: payload.taskId,
				data,
				title: payload.title
			})
		}

		close()
	}

	return <SchedulePickerSheet ref={sheetRef} onConfirm={handleConfirm} />
}
