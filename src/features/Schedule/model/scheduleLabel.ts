import { t } from 'i18next'

import type { ScheduleData } from '@/shared/domain/task'

/** Weekday index: 0 = Sunday … 6 = Saturday (matches JS Date.getDay()) */
const WEEKDAY_KEYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const

/**
 * Human-readable short label for chip / form row.
 */
export const formatScheduleLabel = (
	data: ScheduleData | null | undefined
): string => {
	if (!data) return t('schedule.label.none')

	const { rule } = data

	switch (rule.type) {
		case 'once': {
			if (rule.occurrences.length === 0) return t('schedule.label.none')
			if (rule.occurrences.length === 1) {
				const occurrence = rule.occurrences[0]
				return occurrence.time
					? `${occurrence.date} ${occurrence.time}`
					: occurrence.date
			}
			return t('schedule.label.datesCount', {
				count: rule.occurrences.length
			})
		}

		case 'daily': {
			const times = rule.times
				.map((slot) => slot.time)
				.filter((time): time is string => Boolean(time))
			return times.length > 0
				? t('schedule.label.dailyWithTimes', { times: times.join(', ') })
				: t('schedule.label.daily')
		}

		case 'weekly': {
			if (rule.slots.length === 0) return t('schedule.label.weekly')
			const byWeekday = new Map<number, string[]>()
			for (const slot of rule.slots) {
				const times = byWeekday.get(slot.weekday) ?? []
				if (slot.time) times.push(slot.time)
				byWeekday.set(slot.weekday, times)
			}
			const parts = [...byWeekday.entries()]
				.sort(([weekdayA], [weekdayB]) => weekdayA - weekdayB)
				.map(([weekday, times]) => {
					const dayKey = WEEKDAY_KEYS[weekday] ?? String(weekday)
					const dayLabel = t(`schedule.weekday.${dayKey}`)
					return times.length > 0 ? `${dayLabel} ${times.join(', ')}` : dayLabel
				})
			return parts.join(' · ')
		}

		case 'monthly': {
			const days = rule.occurrences
				.map((occurrence) => occurrence.dayOfMonth)
				.sort((dayA, dayB) => dayA - dayB)
			return t('schedule.label.monthly', { days: days.join(', ') })
		}

		case 'yearly': {
			return t('schedule.label.yearly', {
				count: rule.occurrences.length
			})
		}

		default:
			return t('schedule.label.fallback')
	}
}
