import { DateTimePicker } from '@expo/ui/community/datetime-picker'
import { TrueSheet } from '@lodev09/react-native-true-sheet'
import { format, parseISO } from 'date-fns'
import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
	Platform,
	Pressable,
	ScrollView,
	type ScrollViewInstance,
	Text,
	View
} from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import type {
	ScheduleData,
	ScheduleNotification,
	ScheduleRule
} from '@/shared/domain/task'
import { getDateFnsLocale } from '@/shared/i18n/dateFnsLocale'
import { STYLE_VARS } from '@/shared/styles/common'
import { Button } from '@/shared/ui/Button'
import { ToggleGroup } from '@/shared/ui/ToggleGroup'
import { useDatePickerSheetStore } from '../model/datePickerSheet.store'
import { useTimePickerSheetStore } from '../model/timePickerSheet.store'

const WEEKDAYS = [
	{ value: 1, labelKey: 'schedule.weekday.Mo' },
	{ value: 2, labelKey: 'schedule.weekday.Tu' },
	{ value: 3, labelKey: 'schedule.weekday.We' },
	{ value: 4, labelKey: 'schedule.weekday.Th' },
	{ value: 5, labelKey: 'schedule.weekday.Fr' },
	{ value: 6, labelKey: 'schedule.weekday.Sa' },
	{ value: 0, labelKey: 'schedule.weekday.Su' }
] as const

const MONTH_DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

const NOTIFICATION_OPTIONS = [
	{ value: null, labelKey: 'schedule.notification.none' },
	{ value: 5, labelKey: 'schedule.notification.5 minutes' },
	{ value: 15, labelKey: 'schedule.notification.15 minutes' },
	{ value: 30, labelKey: 'schedule.notification.30 minutes' },
	{ value: 60, labelKey: 'schedule.notification.1 hour' },
	{ value: 1440, labelKey: 'schedule.notification.1 day' }
] as const

const parseTimeString = (
	timeString: string
): { hours: number; minutes: number } => {
	const match = timeString.trim().match(/^(\d{1,2}):(\d{2})$/)
	if (!match) {
		return { hours: 9, minutes: 0 }
	}
	const hours = Math.min(23, Math.max(0, Number(match[1])))
	const minutes = Math.min(59, Math.max(0, Number(match[2])))
	return { hours, minutes }
}

const formatTimeString = (hours: number, minutes: number): string => {
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

const formatDateString = (date: Date): string => {
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	return `${year}-${month}-${day}`
}

const getDefaultOnceDate = (): string => formatDateString(new Date())

// Picks the nearest year where the date exists (matters for February 29)
const getYearlyDateString = (month: number, day: number): string => {
	let year = new Date().getFullYear()
	while (new Date(year, month - 1, day).getDate() !== day) {
		year++
	}
	return formatDateString(new Date(year, month - 1, day))
}

const formatDateLabel = (dateString: string): string => {
	return format(parseISO(dateString), 'd MMM yyyy', {
		locale: getDateFnsLocale()
	}).replace(/\./g, '')
}

type RuleType = ScheduleRule['type']
type TimeMode = 'during_the_day' | 'by_time'

export type SchedulePickerSheetRef = {
	present: (initial?: ScheduleData | null, taskTitle?: string) => void
	dismiss: () => void
}

type Props = {
	onConfirm: (data: ScheduleData | null) => void
}

export const SchedulePickerSheet = forwardRef<SchedulePickerSheetRef, Props>(
	function SchedulePickerSheet({ onConfirm }, ref) {
		const { t } = useTranslation()
		const { theme } = useUnistyles()
		const sheetRef = useRef<TrueSheet>(null)
		const scrollViewRef = useRef<ScrollViewInstance>(null)
		const openDatePicker = useDatePickerSheetStore((state) => state.open)
		const openTimePicker = useTimePickerSheetStore((state) => state.open)
		const [taskTitle, setTaskTitle] = useState('')
		const [activeTimePicker, setActiveTimePicker] = useState<
			| 'weekly'
			| 'daily'
			| 'once'
			| 'periodic'
			| 'once-date'
			| 'yearly-date'
			| 'exception-date'
			| 'start-date'
			| 'end-date'
			| 'reminder'
			| null
		>(null)
		const [startDate, setStartDate] = useState(getDefaultOnceDate)
		const [endDate, setEndDate] = useState('')
		const [nativeTimePickerValue, setNativeTimePickerValue] = useState(
			new Date()
		)

		const [ruleType, setRuleType] = useState<RuleType | 'none'>('none')
		const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([
			1, 2, 3, 4, 5
		])
		const [weeklyTime, setWeeklyTime] = useState('') // was '20:00'
		const [dailyTimesText, setDailyTimesText] = useState('') // was '09:00, 19:00'
		const [onceDate, setOnceDate] = useState(getDefaultOnceDate)
		const [onceTime, setOnceTime] = useState('')
		const [selectedMonthDays, setSelectedMonthDays] = useState<number[]>(() => [
			new Date().getDate()
		])
		const [yearlyDate, setYearlyDate] = useState(getDefaultOnceDate)
		// Shared by monthly and yearly rules
		const [periodicTime, setPeriodicTime] = useState('')
		const [timeMode, setTimeMode] = useState<TimeMode>('during_the_day')
		const [notificationMinutesBefore, setNotificationMinutesBefore] = useState<
			number | null
		>(null)
		const [notifyAtStart, setNotifyAtStart] = useState(false)
		const [reminderTime, setReminderTime] = useState('')
		const [exceptions, setExceptions] = useState<string[]>([])

		const resetFromData = (data?: ScheduleData | null) => {
			setExceptions(data?.exceptions ?? [])
			setSelectedMonthDays([new Date().getDate()])
			setYearlyDate(getDefaultOnceDate())
			setPeriodicTime('')

			const periodRule = data && data.rule.type !== 'once' ? data.rule : null
			setStartDate(periodRule?.startDate ?? getDefaultOnceDate())
			setEndDate(periodRule?.endDate ?? '')
			setReminderTime(data?.notification?.time ?? '')

			if (!data) {
				setRuleType('none')
				setSelectedWeekdays([1, 2, 3, 4, 5])
				setWeeklyTime('00:00')
				setDailyTimesText('00:00')
				setOnceDate(getDefaultOnceDate())
				setOnceTime('')
				setTimeMode('during_the_day')
				setNotificationMinutesBefore(null)
				setNotifyAtStart(false)
				return
			}

			const { rule } = data
			setRuleType(rule.type)

			if (rule.type === 'weekly') {
				const weekdays = [...new Set(rule.slots.map((slot) => slot.weekday))]
				setSelectedWeekdays(weekdays)
				const firstTime = rule.slots.find((slot) => slot.time)?.time ?? ''
				setWeeklyTime(firstTime)
			}

			if (rule.type === 'daily') {
				const timesWithValue = rule.times
					.map((slot) => slot.time)
					.filter((time): time is string => Boolean(time))
				setDailyTimesText(timesWithValue.join(', '))
			}

			if (rule.type === 'once' && rule.occurrences[0]) {
				setOnceDate(rule.occurrences[0].date || getDefaultOnceDate())
				setOnceTime(rule.occurrences[0].time ?? '')
			}

			if (rule.type === 'monthly') {
				setSelectedMonthDays(
					rule.occurrences.map((occurrence) => occurrence.dayOfMonth)
				)
				setPeriodicTime(
					rule.occurrences.find((occurrence) => occurrence.time)?.time ?? ''
				)
			}

			if (rule.type === 'yearly' && rule.occurrences[0]) {
				const { month, day, time } = rule.occurrences[0]
				setYearlyDate(getYearlyDateString(month, day))
				setPeriodicTime(time ?? '')
			}

			const ruleHasTime =
				(rule.type === 'weekly' && rule.slots.some((slot) => slot.time)) ||
				(rule.type === 'daily' && rule.times.some((slot) => slot.time)) ||
				(rule.type === 'once' && Boolean(rule.occurrences[0]?.time)) ||
				((rule.type === 'monthly' || rule.type === 'yearly') &&
					rule.occurrences.some((occurrence) => occurrence.time))
			setTimeMode(ruleHasTime ? 'by_time' : 'during_the_day')

			const notification = data.notification
			setNotificationMinutesBefore(notification?.minutesBefore ?? null)
			setNotifyAtStart(notification?.notifyAtStart ?? false)
		}

		useImperativeHandle(ref, () => ({
			present: (initial, nextTaskTitle) => {
				setTaskTitle(nextTaskTitle?.trim() ?? '')
				resetFromData(initial)
				sheetRef.current?.present()
			},
			dismiss: () => {
				sheetRef.current?.dismiss()
			}
		}))

		const toggleWeekday = (weekday: number) => {
			setSelectedWeekdays((current) => {
				if (current.includes(weekday)) {
					return current.filter((value) => value !== weekday)
				}
				return [...current, weekday].sort((valueA, valueB) => {
					const order = [1, 2, 3, 4, 5, 6, 0]
					return order.indexOf(valueA) - order.indexOf(valueB)
				})
			})
		}

		const toggleMonthDay = (dayOfMonth: number) => {
			setSelectedMonthDays((current) => {
				if (!current.includes(dayOfMonth)) {
					return [...current, dayOfMonth].sort((dayA, dayB) => dayA - dayB)
				}
				// At least one day must stay selected
				return current.length > 1
					? current.filter((day) => day !== dayOfMonth)
					: current
			})
		}

		const restoreException = (dateString: string) => {
			setExceptions((currentExceptions) =>
				currentExceptions.filter(
					(exceptionDate) => exceptionDate !== dateString
				)
			)
		}

		const parseTimes = (text: string): string[] => {
			return text
				.split(',')
				.map((part) => part.trim())
				.filter((part) => /^\d{1,2}:\d{2}$/.test(part))
		}

		const changeTimeMode = (nextTimeMode: TimeMode) => {
			setTimeMode(nextTimeMode)

			if (nextTimeMode === 'by_time') {
				setWeeklyTime((current) => current || '00:00')
				setDailyTimesText((current) => current || '00:00')
				setOnceTime((current) => current || '00:00')
				setPeriodicTime((current) => current || '00:00')
			}
		}

		const hasConcreteTime = (): boolean => {
			if (timeMode === 'during_the_day') {
				return false
			}

			if (ruleType === 'weekly') {
				return weeklyTime.trim().length > 0
			}
			if (ruleType === 'daily') {
				return parseTimes(dailyTimesText).length > 0
			}
			if (ruleType === 'once') {
				return onceTime.trim().length > 0
			}
			if (ruleType === 'monthly' || ruleType === 'yearly') {
				return periodicTime.trim().length > 0
			}
			return false
		}

		const showNativeTimePicker = (
			target: 'weekly' | 'daily' | 'once' | 'periodic' | 'reminder',
			timeString: string,
			fallback: string
		) => {
			const { hours, minutes } = parseTimeString(timeString || fallback)
			const date = new Date()

			date.setHours(hours, minutes, 0, 0)

			setNativeTimePickerValue(date)
			setActiveTimePicker(target)
		}

		const showNativeDatePicker = (
			dateString: string,
			target:
				| 'once-date'
				| 'yearly-date'
				| 'exception-date'
				| 'start-date'
				| 'end-date'
		) => {
			const date = dateString ? parseISO(dateString) : new Date()

			setNativeTimePickerValue(date)
			setActiveTimePicker(target)
		}

		const openWeeklyTimePicker = () => {
			if (Platform.OS === 'android') {
				showNativeTimePicker('weekly', weeklyTime, '00:00')
				return
			}
			const { hours, minutes } = parseTimeString(weeklyTime.trim() || '00:00')
			openTimePicker({
				hours,
				minutes,
				title: t('schedule.Time'),
				onChange: (nextHours, nextMinutes) => {
					setWeeklyTime(formatTimeString(nextHours, nextMinutes))
				}
			})
		}

		const openDailyTimePicker = () => {
			if (Platform.OS === 'android') {
				showNativeTimePicker(
					'daily',
					parseTimes(dailyTimesText)[0] ?? '',
					'00:00'
				)
				return
			}
			const firstParsed = parseTimes(dailyTimesText)[0]
			const fallback = dailyTimesText.trim() || '00:00'
			const { hours, minutes } = parseTimeString(firstParsed ?? fallback)
			openTimePicker({
				hours,
				minutes,
				title: t('schedule.Time'),
				onChange: (nextHours, nextMinutes) => {
					setDailyTimesText(formatTimeString(nextHours, nextMinutes))
				}
			})
		}

		const openOnceDatePicker = () => {
			if (Platform.OS === 'android') {
				showNativeDatePicker(onceDate, 'once-date')
				return
			}
			openDatePicker({
				date: onceDate.trim() || getDefaultOnceDate(),
				title: t('schedule.Date'),
				onChange: (nextDate) => {
					setOnceDate(nextDate)
				}
			})
		}

		const openExceptionDatePicker = () => {
			const defaultDate = formatDateString(new Date())

			if (Platform.OS === 'android') {
				showNativeDatePicker(defaultDate, 'exception-date')
				return
			}

			openDatePicker({
				date: defaultDate,
				title: t('schedule.Date'),
				onChange: (nextDate) => {
					setExceptions((currentExceptions) =>
						currentExceptions.includes(nextDate)
							? currentExceptions
							: [...currentExceptions, nextDate].sort()
					)
				}
			})
		}

		const openOnceTimePicker = () => {
			if (Platform.OS === 'android') {
				showNativeTimePicker('once', onceTime, '10:00')
				return
			}
			const { hours, minutes } = parseTimeString(onceTime.trim() || '10:00')
			openTimePicker({
				hours,
				minutes,
				title: t('schedule.Time'),
				onChange: (nextHours, nextMinutes) => {
					setOnceTime(formatTimeString(nextHours, nextMinutes))
				}
			})
		}

		const openPeriodicTimePicker = () => {
			if (Platform.OS === 'android') {
				showNativeTimePicker('periodic', periodicTime, '10:00')
				return
			}
			const { hours, minutes } = parseTimeString(periodicTime.trim() || '10:00')
			openTimePicker({
				hours,
				minutes,
				title: t('schedule.Time'),
				onChange: (nextHours, nextMinutes) => {
					setPeriodicTime(formatTimeString(nextHours, nextMinutes))
				}
			})
		}

		const openYearlyDatePicker = () => {
			if (Platform.OS === 'android') {
				showNativeDatePicker(yearlyDate, 'yearly-date')
				return
			}
			openDatePicker({
				date: yearlyDate,
				title: t('schedule.Date'),
				onChange: setYearlyDate
			})
		}

		const openReminderTimePicker = () => {
			if (Platform.OS === 'android') {
				showNativeTimePicker('reminder', reminderTime, '00:00')
				return
			}
			const { hours, minutes } = parseTimeString(reminderTime || '00:00')
			openTimePicker({
				hours,
				minutes,
				title: t('schedule.Time'),
				onChange: (nextHours, nextMinutes) => {
					setReminderTime(formatTimeString(nextHours, nextMinutes))
				}
			})

			// The picker reports changes only, so apply the initial value right away
			setReminderTime((currentTime) => currentTime || '00:00')
		}

		const changeStartDate = (nextDate: string) => {
			setStartDate(nextDate)
			setEndDate((currentEndDate) =>
				currentEndDate && currentEndDate < nextDate ? nextDate : currentEndDate
			)
		}

		const openStartDatePicker = () => {
			if (Platform.OS === 'android') {
				showNativeDatePicker(startDate, 'start-date')
				return
			}
			openDatePicker({
				date: startDate,
				title: t('schedule.From'),
				onChange: changeStartDate
			})
		}

		const openEndDatePicker = () => {
			if (Platform.OS === 'android') {
				showNativeDatePicker(endDate || startDate, 'end-date')
				return
			}
			openDatePicker({
				date: endDate || startDate,
				minDate: startDate,
				title: t('schedule.To'),
				onChange: setEndDate
			})

			// The picker reports changes only, so apply the initial value right away
			setEndDate((currentEndDate) => currentEndDate || startDate)
		}

		const timeFields = new Map<
			RuleType | 'none',
			{ value: string; onPress: () => void }
		>([
			['once', { value: onceTime, onPress: openOnceTimePicker }],
			['daily', { value: dailyTimesText, onPress: openDailyTimePicker }],
			['weekly', { value: weeklyTime, onPress: openWeeklyTimePicker }],
			['monthly', { value: periodicTime, onPress: openPeriodicTimePicker }],
			['yearly', { value: periodicTime, onPress: openPeriodicTimePicker }]
		])

		const handleConfirm = () => {
			if (ruleType === 'none') {
				onConfirm(null)
				sheetRef.current?.dismiss()
				return
			}

			let rule: ScheduleRule

			const period = { startDate, ...(endDate && { endDate }) }

			if (ruleType === 'weekly') {
				// weekly
				const normalizedTime = timeMode === 'by_time' ? weeklyTime.trim() : ''
				rule = {
					type: 'weekly',
					...period,
					slots: selectedWeekdays.map((weekday) => ({
						weekday,
						time: normalizedTime.length > 0 ? normalizedTime : null
					}))
				}
			} else if (ruleType === 'daily') {
				// daily
				const times = timeMode === 'by_time' ? parseTimes(dailyTimesText) : []
				rule = {
					type: 'daily',
					...period,
					times: times.length > 0 ? times.map((time) => ({ time })) : [] // every day, no specific time — paired with utils change above
				}
			} else if (ruleType === 'once') {
				rule = {
					type: 'once',
					occurrences: [
						{
							date: onceDate.trim(),
							// once, inside occurrences
							time: timeMode === 'by_time' ? onceTime.trim() || null : null
						}
					]
				}
			} else if (ruleType === 'monthly') {
				const time = timeMode === 'by_time' ? periodicTime.trim() || null : null
				rule = {
					type: 'monthly',
					...period,
					occurrences: selectedMonthDays.map((dayOfMonth) => ({
						dayOfMonth,
						time
					}))
				}
			} else {
				const date = parseISO(yearlyDate)
				rule = {
					type: 'yearly',
					...period,
					occurrences: [
						{
							month: date.getMonth() + 1,
							day: date.getDate(),
							time: timeMode === 'by_time' ? periodicTime.trim() || null : null
						}
					]
				}
			}

			let notification: ScheduleNotification | null = null

			if (hasConcreteTime()) {
				const hasAdvance =
					notificationMinutesBefore !== null && notificationMinutesBefore > 0
				const hasAtStart = notifyAtStart

				if (hasAdvance || hasAtStart) {
					notification = {
						minutesBefore: hasAdvance ? notificationMinutesBefore : null,
						notifyAtStart: hasAtStart
					}
				}
			}

			if (timeMode === 'during_the_day' && reminderTime) {
				notification = {
					minutesBefore: null,
					notifyAtStart: false,
					time: reminderTime
				}
			}

			onConfirm({ rule, exceptions, notification })
			sheetRef.current?.dismiss()
		}

		return (
			<TrueSheet
				ref={sheetRef}
				scrollableRef={scrollViewRef}
				detents={['auto']}
				cornerRadius={STYLE_VARS.radius_2xl}
				style={{ backgroundColor: theme.colors.surfaceDeeper }}
				grabber
				grabberOptions={{
					// width: 48,
					// height: 6,
					// topMargin: 10,
					color: theme.colors.minor
				}}
			>
				<ScrollView ref={scrollViewRef} contentContainerStyle={styles.Content}>
					<Text style={styles.Title}>
						{taskTitle
							? t('schedule.Schedule for task', { title: taskTitle })
							: t('schedule.Schedule')}
					</Text>

					<View style={styles.TypeRow}>
						{(
							[
								['none', 'schedule.type.none'],
								['once', 'schedule.type.once'],
								['daily', 'schedule.type.daily'],
								['weekly', 'schedule.type.weekly'],
								['monthly', 'schedule.type.monthly'],
								['yearly', 'schedule.type.yearly']
							] as const
						).map(([value, labelKey]) => (
							<Pressable
								key={value}
								style={[
									styles.TypeChip,
									ruleType === value && styles.TypeChip_active
								]}
								onPress={() => setRuleType(value)}
							>
								<Text
									style={[
										styles.TypeChip__label,
										ruleType === value && styles.TypeChip__label_active
									]}
								>
									{t(labelKey)}
								</Text>
							</Pressable>
						))}
					</View>

					{ruleType === 'weekly' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>
								{t('schedule.Days of week')}
							</Text>
							<View style={styles.WeekdayRow}>
								{WEEKDAYS.map((weekday) => {
									const isSelected = selectedWeekdays.includes(weekday.value)
									return (
										<Pressable
											key={weekday.value}
											style={[
												styles.WeekdayChip,
												isSelected && styles.WeekdayChip_active
											]}
											onPress={() => toggleWeekday(weekday.value)}
										>
											<Text
												style={[
													styles.WeekdayChip__label,
													isSelected && styles.WeekdayChip__label_active
												]}
											>
												{t(weekday.labelKey)}
											</Text>
										</Pressable>
									)
								})}
							</View>

							{/* <Text style={styles.Section__label}>
								{t('schedule.Time (optional)')}
							</Text> */}
							{/* <Pressable
								style={styles.TimeField}
								onPress={openWeeklyTimePicker}
							>
								<Text
									style={[
										styles.TimeField__value,
										!weeklyTime.trim() && styles.TimeField__placeholder
									]}
								>
									{weeklyTime.trim() || t('schedule.Select time')}
								</Text>
							</Pressable>
							<Text style={styles.Hint}>{t('schedule.Weekly time hint')}</Text> */}
						</View>
					)}
					{/*
					{ruleType === 'daily' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>
								{t('schedule.Time (optional)')}
							</Text>
							<Pressable style={styles.TimeField} onPress={openDailyTimePicker}>
								<Text
									style={[
										styles.TimeField__value,
										!dailyTimesText.trim() && styles.TimeField__placeholder
									]}
								>
									{dailyTimesText.trim() || t('schedule.Select time')}
								</Text>
							</Pressable>
						</View>
					)} */}

					{ruleType === 'monthly' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>
								{t('schedule.Month days')}
							</Text>
							<View style={styles.WeekdayRow}>
								{MONTH_DAYS.map((dayOfMonth) => {
									const isSelected = selectedMonthDays.includes(dayOfMonth)
									return (
										<Pressable
											key={dayOfMonth}
											style={[
												styles.WeekdayChip,
												isSelected && styles.WeekdayChip_active
											]}
											onPress={() => toggleMonthDay(dayOfMonth)}
										>
											<Text
												style={[
													styles.WeekdayChip__label,
													isSelected && styles.WeekdayChip__label_active
												]}
											>
												{dayOfMonth}
											</Text>
										</Pressable>
									)
								})}
							</View>
						</View>
					)}

					{ruleType === 'yearly' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>{t('schedule.Date')}</Text>
							<Pressable
								style={styles.TimeField}
								onPress={openYearlyDatePicker}
							>
								<Text style={styles.TimeField__value}>
									{format(parseISO(yearlyDate), 'd MMMM', {
										locale: getDateFnsLocale()
									})}
								</Text>
							</Pressable>
						</View>
					)}

					{ruleType === 'once' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>{t('schedule.Date')}</Text>
							<Pressable style={styles.TimeField} onPress={openOnceDatePicker}>
								<Text
									style={[
										styles.TimeField__value,
										!onceDate.trim() && styles.TimeField__placeholder
									]}
								>
									{onceDate.trim()
										? format(parseISO(onceDate), 'd MMM yyyy', {
												locale: getDateFnsLocale()
											}).replace(/\./g, '')
										: t('schedule.Select date')}
								</Text>
							</Pressable>
							{/* <Text style={styles.Section__label}>
								{t('schedule.Time (optional)')}
							</Text>
							<Pressable style={styles.TimeField} onPress={openOnceTimePicker}>
								<Text
									style={[
										styles.TimeField__value,
										!onceTime.trim() && styles.TimeField__placeholder
									]}
								>
									{onceTime.trim() || t('schedule.Select time')}
								</Text>
							</Pressable> */}
						</View>
					)}

					{ruleType !== 'none' && ruleType !== 'once' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>{t('schedule.Period')}</Text>
							<View style={styles.PeriodRow}>
								<Pressable
									style={[styles.TimeField, styles.PeriodRow__field]}
									onPress={openStartDatePicker}
								>
									<Text style={styles.TimeField__value}>
										{t('schedule.From')} {formatDateLabel(startDate)}
									</Text>
								</Pressable>

								<Pressable
									style={[styles.TimeField, styles.PeriodRow__field]}
									onPress={openEndDatePicker}
								>
									<Text
										style={[
											styles.TimeField__value,
											!endDate && styles.TimeField__placeholder
										]}
									>
										{endDate
											? `${t('schedule.To')} ${formatDateLabel(endDate)}`
											: t('schedule.No end date')}
									</Text>
									{Boolean(endDate) && (
										<Pressable hitSlop={12} onPress={() => setEndDate('')}>
											<Text style={styles.TimeField__placeholder}>✕</Text>
										</Pressable>
									)}
								</Pressable>
							</View>
						</View>
					)}

					{ruleType !== 'none' && ruleType !== 'once' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>
								{t('schedule.Excluded days')}
							</Text>

							<View style={styles.TypeRow}>
								{exceptions.map((dateString) => (
									<Pressable
										key={dateString}
										style={styles.TypeChip}
										onPress={() => restoreException(dateString)}
									>
										<Text style={styles.TypeChip__label}>
											{format(parseISO(dateString), 'd MMM yyyy', {
												locale: getDateFnsLocale()
											}).replace(/\./g, '')}
											{'  ✕'}
										</Text>
									</Pressable>
								))}

								<Pressable
									style={styles.TypeChip}
									onPress={openExceptionDatePicker}
								>
									<Text style={styles.TypeChip__label}>
										+ {t('schedule.Add exception')}
									</Text>
								</Pressable>
							</View>
						</View>
					)}

					{ruleType !== 'none' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>{t('schedule.Time')}</Text>
							<ToggleGroup
								value={timeMode}
								onChange={(value) => changeTimeMode(value as TimeMode)}
								buttons={[
									{
										value: 'during_the_day',
										label: t('schedule.timeMode.during_the_day')
									},
									{ value: 'by_time', label: t('schedule.timeMode.by_time') }
								]}
							/>

							{timeMode === 'by_time' && (
								<Pressable
									style={styles.TimeField}
									onPress={timeFields.get(ruleType)?.onPress}
								>
									<Text style={styles.TimeField__value}>
										{timeFields.get(ruleType)?.value}
									</Text>
								</Pressable>
							)}
						</View>
					)}

					{ruleType !== 'none' && timeMode === 'during_the_day' && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>
								{t('schedule.Notification')}
							</Text>
							<Pressable
								style={[styles.TimeField, styles.TimeField_row]}
								onPress={openReminderTimePicker}
							>
								<Text
									style={[
										styles.TimeField__value,
										!reminderTime && styles.TimeField__placeholder
									]}
								>
									{reminderTime || t('schedule.notification.none')}
								</Text>
								{Boolean(reminderTime) && (
									<Pressable hitSlop={12} onPress={() => setReminderTime('')}>
										<Text style={styles.TimeField__placeholder}>✕</Text>
									</Pressable>
								)}
							</Pressable>
						</View>
					)}

					{hasConcreteTime() && (
						<View style={styles.Section}>
							<Text style={styles.Section__label}>
								{t('schedule.Notification')}
							</Text>
							<View style={styles.TypeRow}>
								{NOTIFICATION_OPTIONS.map((option) => {
									const isSelected = notificationMinutesBefore === option.value
									return (
										<Pressable
											key={String(option.value)}
											style={[
												styles.TypeChip,
												isSelected && styles.TypeChip_active
											]}
											onPress={() => setNotificationMinutesBefore(option.value)}
										>
											<Text
												style={[
													styles.TypeChip__label,
													isSelected && styles.TypeChip__label_active
												]}
											>
												{t(option.labelKey)}
											</Text>
										</Pressable>
									)
								})}
							</View>

							<Pressable
								style={styles.CheckboxRow}
								onPress={() => setNotifyAtStart((current) => !current)}
							>
								<View
									style={[
										styles.Checkbox,
										notifyAtStart && styles.Checkbox_checked
									]}
								>
									{notifyAtStart && (
										<Text style={styles.Checkbox__mark}>✓</Text>
									)}
								</View>
								<Text style={styles.CheckboxRow__label}>
									{t('schedule.At task start')}
								</Text>
							</Pressable>
						</View>
					)}

					<View style={styles.Actions}>
						<Button
							variant='secondary'
							style={{ flex: 1 }}
							onPress={() => sheetRef.current?.dismiss()}
						>
							{t('buttons.Cancel')}
						</Button>
						<Button style={{ flex: 1 }} onPress={handleConfirm}>
							{t('Done')}
						</Button>
					</View>
				</ScrollView>
				{Platform.OS === 'android' && activeTimePicker && (
					<DateTimePicker
						value={nativeTimePickerValue}
						mode={activeTimePicker.endsWith('-date') ? 'date' : 'time'}
						minimumDate={
							activeTimePicker === 'end-date' ? parseISO(startDate) : undefined
						}
						presentation='dialog'
						is24Hour
						onValueChange={(_, selectedDate) => {
							setActiveTimePicker(null)

							if (!selectedDate) return

							if (activeTimePicker === 'start-date') {
								changeStartDate(formatDateString(selectedDate))
								return
							}

							if (activeTimePicker === 'end-date') {
								setEndDate(formatDateString(selectedDate))
								return
							}

							if (activeTimePicker === 'once-date') {
								setOnceDate(formatDateString(selectedDate))
								return
							}

							if (activeTimePicker === 'yearly-date') {
								setYearlyDate(formatDateString(selectedDate))
								return
							}

							if (activeTimePicker === 'exception-date') {
								const nextDate = formatDateString(selectedDate)

								setExceptions((currentExceptions) =>
									currentExceptions.includes(nextDate)
										? currentExceptions
										: [...currentExceptions, nextDate].sort()
								)
								return
							}

							if (!selectedDate) return

							const formattedTime = formatTimeString(
								selectedDate.getHours(),
								selectedDate.getMinutes()
							)

							if (activeTimePicker === 'weekly') {
								setWeeklyTime(formattedTime)
							} else if (activeTimePicker === 'daily') {
								setDailyTimesText(formattedTime)
							} else if (activeTimePicker === 'periodic') {
								setPeriodicTime(formattedTime)
							} else if (activeTimePicker === 'reminder') {
								setReminderTime(formattedTime)
							} else {
								setOnceTime(formattedTime)
							}
						}}
						onDismiss={() => setActiveTimePicker(null)}
					/>
				)}
			</TrueSheet>
		)
	}
)

const styles = StyleSheet.create((theme, rt) => ({
	Content: {
		paddingTop: 36,
		padding: STYLE_VARS.sidePadding,
		paddingBottom: STYLE_VARS.sidePadding + 24,
		gap: 20
	},
	Title: {
		fontSize: 18 * rt.fontScale,
		lineHeight: 24 * rt.fontScale,
		fontWeight: '600',
		color: theme.colors.major,
		marginBottom: 4
	},
	TypeRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8
	},
	TypeChip: {
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 20,
		backgroundColor: theme.colors.surface
	},
	TypeChip_active: {
		backgroundColor: theme.colors.primary
	},
	TypeChip__label: {
		fontSize: 14 * rt.fontScale,
		color: theme.colors.major
	},
	TypeChip__label_active: {
		color: '#fff'
	},
	Section: {
		gap: 8
	},
	Section__label: {
		fontSize: 13 * rt.fontScale,
		color: theme.colors.minor,
		fontWeight: '500',
		textTransform: 'uppercase'
	},
	WeekdayRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8
	},
	WeekdayChip: {
		width: 40,
		height: 40,
		borderRadius: 20,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: theme.colors.surface
	},
	WeekdayChip_active: {
		backgroundColor: theme.colors.primary
	},
	WeekdayChip__label: {
		fontSize: 13 * rt.fontScale,
		color: theme.colors.major
	},
	WeekdayChip__label_active: {
		color: '#fff'
	},
	TimeInput: {
		backgroundColor: theme.colors.surface,
		borderRadius: STYLE_VARS.radius_sm,
		paddingHorizontal: 12,
		paddingVertical: 10,
		fontSize: 16 * rt.fontScale,
		color: theme.colors.major
	},
	TimeField: {
		backgroundColor: theme.colors.surface,
		borderRadius: STYLE_VARS.radius_sm,
		paddingHorizontal: 12,
		paddingVertical: 12
	},
	TimeField_row: {
		flexDirection: 'row',
		justifyContent: 'space-between'
	},
	TimeField__value: {
		fontSize: 16 * rt.fontScale,
		color: theme.colors.major
	},
	TimeField__placeholder: {
		color: theme.colors.minor
	},
	Hint: {
		fontSize: 12 * rt.fontScale,
		color: theme.colors.minor
	},
	Actions: {
		flexDirection: 'row',
		gap: theme.spacing.sm,
		marginTop: 8
	},

	CheckboxRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		paddingVertical: 4
	},
	Checkbox: {
		width: 22,
		height: 22,
		borderRadius: 6,
		borderWidth: 1.5,
		borderColor: theme.colors.minor,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: theme.colors.surface
	},
	Checkbox_checked: {
		backgroundColor: theme.colors.primary,
		borderColor: theme.colors.primary
	},
	Checkbox__mark: {
		color: '#fff',
		fontSize: 14 * rt.fontScale,
		fontWeight: '700',
		lineHeight: 16 * rt.fontScale
	},
	CheckboxRow__label: {
		fontSize: 14 * rt.fontScale,
		color: theme.colors.major
	},
	PeriodRow: {
		flexDirection: 'row',
		gap: 8
	},
	PeriodRow__field: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 8
	}
}))
