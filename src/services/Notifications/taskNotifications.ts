import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

import type { ScheduleData } from '@/shared/domain/task'

import type { NotificationFire } from './expandFireDates'
import { expandNotificationFireDates } from './expandFireDates'
import { getAndroidChannelId, requestNotificationPermissions } from './setup'

const NOTIFICATION_ID_PREFIX = 'mog:task:'
// Android allows 500 alarms per app, iOS keeps only 64 pending notifications.
// The gap is reserved for timer notifications.
const MAX_TASK_NOTIFICATIONS = Platform.OS === 'ios' ? 50 : 400

let schedulingQueue: Promise<void> = Promise.resolve()

const buildNotificationId = (
	taskId: string,
	kind: NotificationFire['kind'],
	occurrenceAt: Date
): string => {
	const year = occurrenceAt.getFullYear()
	const month = String(occurrenceAt.getMonth() + 1).padStart(2, '0')
	const day = String(occurrenceAt.getDate()).padStart(2, '0')
	const hour = String(occurrenceAt.getHours()).padStart(2, '0')
	const minute = String(occurrenceAt.getMinutes()).padStart(2, '0')
	return `${NOTIFICATION_ID_PREFIX}${taskId}:${kind}:${year}-${month}-${day}T${hour}:${minute}`
}

const formatMinutesBeforeLabel = (minutes: number): string => {
	if (minutes < 60) return `через ${minutes} мин`
	if (minutes === 60) return 'через 1 час'
	if (minutes % 1440 === 0) {
		const days = minutes / 1440
		return days === 1 ? 'через 1 день' : `через ${days} дн`
	}
	const hours = Math.round(minutes / 60)
	return `через ${hours} ч`
}

export const cancelTaskNotifications = async (
	taskId: string
): Promise<void> => {
	if (Platform.OS === 'web') return

	const prefix = `${NOTIFICATION_ID_PREFIX}${taskId}:`
	const scheduled = await Notifications.getAllScheduledNotificationsAsync()

	await Promise.all(
		scheduled
			.filter((item) => item.identifier.startsWith(prefix))
			.map((item) =>
				Notifications.cancelScheduledNotificationAsync(item.identifier)
			)
	)
}

const getFireTime = (request: Notifications.NotificationRequest): number => {
	const fireAt = request.content.data?.fireAt
	// Notifications without a stored fire time are evicted first
	return typeof fireAt === 'number' ? fireAt : Number.MAX_SAFE_INTEGER
}

/**
 * Keeps only the nearest notifications across all tasks.
 * Cancels the farthest scheduled ones and returns identifiers allowed to schedule.
 */
const reserveNotificationSlots = async (
	fireMap: Map<string, NotificationFire>
): Promise<Set<string>> => {
	const scheduled = await Notifications.getAllScheduledNotificationsAsync()

	const existing = scheduled
		.filter((item) => item.identifier.startsWith(NOTIFICATION_ID_PREFIX))
		.map((item) => ({
			identifier: item.identifier,
			fireTime: getFireTime(item),
			isScheduled: true
		}))

	const candidates = Array.from(fireMap, ([identifier, fire]) => ({
		identifier,
		fireTime: fire.fireAt.getTime(),
		isScheduled: false
	}))

	const sorted = [...existing, ...candidates].sort(
		(first, second) => first.fireTime - second.fireTime
	)

	await Promise.all(
		sorted
			.slice(MAX_TASK_NOTIFICATIONS)
			.filter((item) => item.isScheduled)
			.map((item) =>
				Notifications.cancelScheduledNotificationAsync(item.identifier)
			)
	)

	return new Set(
		sorted
			.slice(0, MAX_TASK_NOTIFICATIONS)
			.filter((item) => !item.isScheduled)
			.map((item) => item.identifier)
	)
}

type ScheduleNotificationsParams = {
	taskId: string
	title: string
	scheduleData: ScheduleData | null | undefined
}

/**
 * Cancels previous notifications for the task and schedules new ones
 * based on scheduleData.notification (horizon ~30 days).
 */
const scheduleTaskNotifications = async ({
	taskId,
	title,
	scheduleData
}: ScheduleNotificationsParams): Promise<void> => {
	if (Platform.OS === 'web') return

	await cancelTaskNotifications(taskId)

	if (!scheduleData?.notification) return

	const hasPermission = await requestNotificationPermissions()
	if (!hasPermission) return

	const fireMap = new Map(
		expandNotificationFireDates(scheduleData).map((fire) => [
			buildNotificationId(taskId, fire.kind, fire.occurrenceAt),
			fire
		])
	)
	const allowedIdentifiers = await reserveNotificationSlots(fireMap)
	const channelId = getAndroidChannelId()

	for (const [identifier, fire] of fireMap) {
		if (!allowedIdentifiers.has(identifier)) continue

		const body =
			fire.kind === 'start'
				? 'Время выполнить задачу'
				: fire.minutesBefore !== null
					? `Начало ${formatMinutesBeforeLabel(fire.minutesBefore)}`
					: 'Напоминание о задаче'

		await Notifications.scheduleNotificationAsync({
			identifier,
			content: {
				title,
				body,
				data: {
					taskId,
					kind: fire.kind,
					fireAt: fire.fireAt.getTime(),
					url: '/task'
				},
				sound: true,
				...(Platform.OS === 'android' ? { channelId } : {})
			},
			trigger: {
				type: Notifications.SchedulableTriggerInputTypes.DATE,
				date: fire.fireAt
			}
		})
	}
}

export const rescheduleTaskNotifications = (
	params: ScheduleNotificationsParams
): Promise<void> => {
	const result = schedulingQueue.then(() => scheduleTaskNotifications(params))
	schedulingQueue = result.catch(() => {})
	return result
}

/**
 * Re-schedules notifications for many tasks (e.g. on app start).
 */
export const resyncAllTaskNotifications = async (
	tasks: {
		id: string
		title: string
		scheduleData: ScheduleData | null | undefined
	}[]
): Promise<void> => {
	if (Platform.OS === 'web') return

	const hasPermission = await requestNotificationPermissions()
	if (!hasPermission) return

	for (const task of tasks) {
		await rescheduleTaskNotifications({
			taskId: task.id,
			title: task.title,
			scheduleData: task.scheduleData
		})
	}
}
