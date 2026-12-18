import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

import { getAndroidChannelId, requestNotificationPermissions } from './setup'

const TIMER_NOTIFICATION_ID_PREFIX = 'mog:timer:'

const buildTimerNotificationId = (blockId: string): string =>
	`${TIMER_NOTIFICATION_ID_PREFIX}${blockId}`

export const cancelTimerNotification = async (
	blockId: string
): Promise<void> => {
	if (Platform.OS === 'web') return

	await Notifications.cancelScheduledNotificationAsync(
		buildTimerNotificationId(blockId)
	)
}

type ScheduleTimerNotificationParams = {
	blockId: string
	taskId: string
	text: string
	remainingMs: number
}

/**
 * Schedules a local notification that fires when the timer expires.
 * Scheduling with the same identifier replaces the previous one.
 */
export const scheduleTimerNotification = async ({
	blockId,
	taskId,
	text,
	remainingMs
}: ScheduleTimerNotificationParams): Promise<void> => {
	if (Platform.OS === 'web' || remainingMs <= 0) return

	const hasPermission = await requestNotificationPermissions()
	if (!hasPermission) return

	await Notifications.scheduleNotificationAsync({
		identifier: buildTimerNotificationId(blockId),
		content: {
			title: 'Таймер завершён',
			body: text,
			data: {
				taskId,
				blockId,
				kind: 'timer',
				url: '/task'
			},
			sound: true,
			...(Platform.OS === 'android' ? { channelId: getAndroidChannelId() } : {})
		},
		trigger: {
			type: Notifications.SchedulableTriggerInputTypes.DATE,
			date: new Date(Date.now() + remainingMs)
		}
	})
}
