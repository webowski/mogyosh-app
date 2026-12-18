import {
	addMonths,
	endOfMonth,
	format,
	isSameDay,
	startOfMonth,
	subMonths
} from 'date-fns'
import { useMemo, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { useSettingsStore } from '@/services/settings/model/settingsStore'
import type { BlockEntity } from '@/shared/domain/block'
import { getDateFnsLocale } from '@/shared/i18n/dateFnsLocale'
import { useLangStore } from '@/shared/model/lang.store'
import { STYLE_VARS } from '@/shared/styles/common'
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'

type CompletedDay = {
	date: Date
	completed: boolean
}

type StatsCalendarProps = {
	blockData: BlockEntity
	completedDays: CompletedDay[]
}

const WEEKS_PER_MONTH = 6
const DAYS_PER_WEEK = 7

const getMonthGridStart = (
	monthDate: Date,
	weekStartDayIndex: number
): Date => {
	const monthStart = startOfMonth(monthDate)
	const monthStartDay = monthStart.getDay()
	const diff = (monthStartDay - weekStartDayIndex + 7) % 7
	const gridStart = new Date(monthStart)
	gridStart.setDate(monthStart.getDate() - diff)
	return gridStart
}

export function StatsCalendar({
	blockData,
	completedDays
}: StatsCalendarProps) {
	const { theme } = useUnistyles()
	const language = useLangStore((state) => state.language)
	const weekStartDayIndex = useSettingsStore((state) => state.weekStartDayIndex)

	const [visibleMonth, setVisibleMonth] = useState(() =>
		startOfMonth(new Date())
	)

	const completedByDayKey = useMemo(() => {
		const map = new Map<string, boolean>()
		for (const item of completedDays) {
			const key = format(item.date, 'yyyy-MM-dd')
			map.set(key, item.completed)
		}
		return map
	}, [completedDays])

	const weekdayLabels = useMemo(
		() => {
			const locale = getDateFnsLocale()
			const gridStart = getMonthGridStart(visibleMonth, weekStartDayIndex)
			return Array.from({ length: DAYS_PER_WEEK }, (_, index) => {
				const date = new Date(gridStart)
				date.setDate(gridStart.getDate() + index)
				return format(date, 'EEEEE', { locale })
			})
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[visibleMonth, weekStartDayIndex, language]
	)

	const dayCells = useMemo(() => {
		const monthStart = startOfMonth(visibleMonth)
		const monthEnd = endOfMonth(visibleMonth)
		const monthStartWeekday = monthStart.getDay()
		const leadingEmptyCount = (monthStartWeekday - weekStartDayIndex + 7) % 7
		const daysInMonth = monthEnd.getDate()
		const today = new Date()

		const cells: {
			key: string
			dayNumber: number | null
			date: Date | null
			isToday: boolean
			completed: boolean
		}[] = []

		for (let index = 0; index < leadingEmptyCount; index++) {
			cells.push({
				key: `empty-start-${index}`,
				dayNumber: null,
				date: null,
				isToday: false,
				completed: false
			})
		}

		for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
			const date = new Date(
				visibleMonth.getFullYear(),
				visibleMonth.getMonth(),
				dayNumber
			)
			const dayKey = format(date, 'yyyy-MM-dd')
			const completed = completedByDayKey.get(dayKey)

			cells.push({
				key: dayKey,
				dayNumber,
				date,
				isToday: isSameDay(date, today),
				completed: completed === true
			})
		}

		return cells
	}, [visibleMonth, weekStartDayIndex, completedByDayKey])

	const monthLabel = useMemo(
		() => {
			const locale = getDateFnsLocale()
			return format(visibleMonth, 'LLLL yyyy', { locale })
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[visibleMonth, language]
	)

	const goToPreviousMonth = () => {
		setVisibleMonth((current) => startOfMonth(subMonths(current, 1)))
	}

	const goToNextMonth = () => {
		setVisibleMonth((current) => startOfMonth(addMonths(current, 1)))
	}

	return (
		<View style={styles.StatsCalendar}>
			{blockData.text_content ? (
				<Text style={styles.StatsCalendar__title} numberOfLines={2}>
					{blockData.text_content}
				</Text>
			) : null}

			<View style={styles.StatsCalendar__header}>
				<Pressable
					onPress={goToPreviousMonth}
					hitSlop={8}
					style={styles.StatsCalendar__navButton}
				>
					<MaterialDesignIcons
						name='chevron-left'
						size={22}
						color={theme.colors.major}
					/>
				</Pressable>
				<Text style={styles.StatsCalendar__monthLabel}>{monthLabel}</Text>
				<Pressable
					onPress={goToNextMonth}
					hitSlop={8}
					style={styles.StatsCalendar__navButton}
				>
					<MaterialDesignIcons
						name='chevron-right'
						size={22}
						color={theme.colors.major}
					/>
				</Pressable>
			</View>

			<View style={styles.StatsCalendar__weekdays}>
				{weekdayLabels.map((label, index) => (
					<Text key={index} style={styles.StatsCalendar__weekday}>
						{label}
					</Text>
				))}
			</View>

			<View style={styles.StatsCalendar__grid}>
				{dayCells.map((cell) => {
					if (cell.dayNumber === null) {
						return (
							<View key={cell.key} style={styles.StatsCalendar__day}>
								<View style={styles.StatsCalendar__dayInner_empty} />
							</View>
						)
					}

					const isFilled = cell.completed

					return (
						<View key={cell.key} style={styles.StatsCalendar__day}>
							<View
								style={[
									styles.StatsCalendar__dayInner,
									isFilled && styles.StatsCalendar__dayInner_filled,
									cell.isToday &&
										!isFilled &&
										styles.StatsCalendar__dayInner_today
								]}
							>
								<Text
									style={[
										styles.StatsCalendar__dayText,
										isFilled && styles.StatsCalendar__dayText_filled
									]}
								>
									{cell.dayNumber}
								</Text>
							</View>
						</View>
					)
				})}
			</View>
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	StatsCalendar: {
		backgroundColor: theme.colors.surface,
		borderRadius: 8,
		paddingTop: 12,
		paddingHorizontal: 12,
		paddingBottom: 12,
		gap: 10
	},
	StatsCalendar__title: {
		fontSize: 15,
		fontWeight: '600',
		lineHeight: 15 * 1.25,
		color: theme.colors.major,
		marginBottom: 2
	},
	StatsCalendar__header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between'
	},
	StatsCalendar__navButton: {
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: 6,
		backgroundColor: theme.colors.borderSubtle
	},
	StatsCalendar__monthLabel: {
		fontSize: 15,
		fontWeight: '600',
		color: theme.colors.major,
		textTransform: 'capitalize'
	},
	StatsCalendar__weekdays: {
		flexDirection: 'row'
	},
	StatsCalendar__weekday: {
		flex: 1,
		textAlign: 'center',
		fontSize: 12,
		color: theme.colors.minor
	},
	StatsCalendar__grid: {
		flexDirection: 'row',
		flexWrap: 'wrap'
	},
	StatsCalendar__day: {
		width: `${100 / DAYS_PER_WEEK}%`,
		aspectRatio: 1.5,
		padding: 2
	},
	StatsCalendar__dayInner: {
		flex: 1,
		borderRadius: STYLE_VARS.radius_md,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: theme.colors.surfaceSubtle
	},
	StatsCalendar__dayInner_filled: {
		backgroundColor: theme.colors.successSubtler
	},
	StatsCalendar__dayInner_today: {
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: theme.colors.primary
	},
	StatsCalendar__dayText: {
		fontSize: 13,
		fontWeight: '500',
		color: theme.colors.major
	},
	StatsCalendar__dayText_muted: {
		color: theme.colors.minor,
		opacity: 0.45
	},
	StatsCalendar__dayText_filled: {
		// color: theme.colors.selectedText ?? theme.colors.surfaceDeep
		color: theme.colors.major
	},
	StatsCalendar__dayInner_empty: {
		flex: 1
	}
}))
