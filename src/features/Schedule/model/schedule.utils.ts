import { format, subDays } from 'date-fns'

import type { ScheduleData, ScheduleRule } from '@/shared/domain/task'

const toDateString = (date: Date): string => {
	return format(date, 'yyyy-MM-dd')
}

const parseLocalDate = (dateString: string): Date => {
	const [year, month, day] = dateString.split('-').map(Number)
	return new Date(year, month - 1, day)
}

const isWithinRange = (
	dateString: string,
	startDate?: string,
	endDate?: string
): boolean => {
	if (startDate && dateString < startDate) return false
	if (endDate && dateString > endDate) return false
	return true
}

/**
 * Returns all scheduled time points for a specific date.
 * Empty array = not scheduled that day (or fully excepted).
 */
export const getScheduleTimesForDate = (
	data: ScheduleData,
	dateString: string
): { time: string | null; endTime?: string | null }[] => {
	if (data.exceptions.includes(dateString)) {
		return []
	}

	const date = parseLocalDate(dateString)
	const rule = data.rule

	switch (rule.type) {
		case 'once': {
			return rule.occurrences
				.filter((occurrence) => occurrence.date === dateString)
				.map((occurrence) => ({
					time: occurrence.time,
					endTime: occurrence.endTime
				}))
		}

		case 'daily': {
			if (!isWithinRange(dateString, rule.startDate, rule.endDate)) {
				return []
			}
			if (rule.times.length === 0) {
				return [{ time: null }]
			}
			return rule.times.map((slot) => ({
				time: slot.time,
				endTime: slot.endTime
			}))
		}

		case 'weekly': {
			if (!isWithinRange(dateString, rule.startDate, rule.endDate)) {
				return []
			}
			const weekday = date.getDay() // 0=Sun … 6=Sat, local, без UTC-сдвига
			return rule.slots
				.filter((slot) => slot.weekday === weekday)
				.map((slot) => ({
					time: slot.time,
					endTime: slot.endTime
				}))
		}

		case 'monthly': {
			if (!isWithinRange(dateString, rule.startDate, rule.endDate)) {
				return []
			}
			const dayOfMonth = date.getDate()
			return rule.occurrences
				.filter((occurrence) => occurrence.dayOfMonth === dayOfMonth)
				.map((occurrence) => ({
					time: occurrence.time,
					endTime: occurrence.endTime
				}))
		}

		case 'yearly': {
			if (!isWithinRange(dateString, rule.startDate, rule.endDate)) {
				return []
			}
			const month = date.getMonth() + 1
			const day = date.getDate()
			return rule.occurrences
				.filter(
					(occurrence) => occurrence.month === month && occurrence.day === day
				)
				.map((occurrence) => ({
					time: occurrence.time,
					endTime: occurrence.endTime
				}))
		}

		default:
			return []
	}
}

export const isScheduledOnDate = (
	data: ScheduleData,
	dateString: string
): boolean => {
	return getScheduleTimesForDate(data, dateString).length > 0
}

export const addException = (
	data: ScheduleData,
	dateString: string
): ScheduleData => {
	if (data.exceptions.includes(dateString)) {
		return data
	}
	return {
		...data,
		exceptions: [...data.exceptions, dateString].sort()
	}
}

export const removeException = (
	data: ScheduleData,
	dateString: string
): ScheduleData => {
	return {
		...data,
		exceptions: data.exceptions.filter(
			(exceptionDate) => exceptionDate !== dateString
		)
	}
}

/**
 * Ends the schedule starting from `dateString` inclusive.
 * Returns null when nothing remains and the schedule should be deleted.
 */
export const endScheduleFromDate = (
	data: ScheduleData,
	dateString: string
): ScheduleData | null => {
	const rule = data.rule

	if (rule.type === 'once') {
		const remainingOccurrences = rule.occurrences.filter(
			(occurrence) => occurrence.date < dateString
		)

		if (remainingOccurrences.length === 0) {
			return null
		}

		return {
			...data,
			rule: {
				...rule,
				occurrences: remainingOccurrences
			}
		}
	}

	// endDate is inclusive in isWithinRange — last active day is the day before dateString
	const lastActiveDate = toDateString(subDays(parseLocalDate(dateString), 1))

	if (rule.startDate && rule.startDate > lastActiveDate) {
		return null
	}

	const nextEndDate =
		rule.endDate && rule.endDate < lastActiveDate ? rule.endDate : lastActiveDate

	if (rule.startDate && nextEndDate < rule.startDate) {
		return null
	}

	const nextRule: ScheduleRule = {
		...rule,
		endDate: nextEndDate
	}

	return {
		...data,
		rule: nextRule
	}
}
