import { TrueSheet } from '@lodev09/react-native-true-sheet'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import {
	Alert,
	Pressable,
	StyleSheet as RNStyleSheet,
	Text,
	View
} from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { endScheduleFromDate } from '@/features/Schedule/model/schedule.utils'
import { useAddScheduleException } from '@/features/Schedule/model/useAddScheduleException'
import { useDeleteSchedule } from '@/features/Schedule/model/useDeleteSchedule'
import { useRemoveScheduleException } from '@/features/Schedule/model/useRemoveScheduleException'
import { useUpsertSchedule } from '@/features/Schedule/model/useUpsertSchedule'
import { scheduleAPI } from '@/features/Schedule/repository/schedule.api'
import { STYLE_VARS } from '@/shared/styles/common'
import {
	useRemoveFromScheduleSheetStore,
	type RemoveFromScheduleSheetPayload
} from './model/removeFromScheduleSheet.store'
import { useDeleteTask } from './model/useDeleteTask'

export function RemoveFromScheduleSheet() {
	const { theme } = useUnistyles()
	const { t } = useTranslation()
	const sheetRef = useRef<TrueSheet>(null)

	const payload = useRemoveFromScheduleSheetStore((state) => state.payload)
	const removeScheduleException = useRemoveScheduleException()
	const close = useRemoveFromScheduleSheetStore((state) => state.close)

	const addScheduleException = useAddScheduleException()
	const deleteSchedule = useDeleteSchedule()
	const upsertSchedule = useUpsertSchedule()
	const deleteTask = useDeleteTask()

	useEffect(() => {
		if (!payload) return
		sheetRef.current?.present()
	}, [payload])

	const dismiss = () => {
		sheetRef.current?.dismiss()
	}

	const handleOnlyToday = (currentPayload: RemoveFromScheduleSheetPayload) => {
		addScheduleException.mutate({
			taskId: currentPayload.taskId,
			dateString: currentPayload.dateString
		})
		dismiss()

		Alert.alert(
			t('removeFromSchedule.Skipped title'),
			t('removeFromSchedule.Skipped description', {
				title: currentPayload.title
			}),
			[
				{
					text: t('removeFromSchedule.Undo skip'),
					onPress: () => {
						removeScheduleException.mutate({
							taskId: currentPayload.taskId,
							dateString: currentPayload.dateString
						})
					}
				},
				{ text: t('buttons.Cancel'), style: 'cancel' }
			]
		)
	}

	const handleFromTodayOnward = async (
		currentPayload: RemoveFromScheduleSheetPayload
	) => {
		try {
			const existing = await scheduleAPI.getScheduleByTaskId(
				currentPayload.taskId
			)
			if (!existing) {
				dismiss()
				return
			}

			const nextData = endScheduleFromDate(
				existing.schedule,
				currentPayload.dateString
			)

			if (!nextData) {
				deleteSchedule.mutate(currentPayload.taskId)
			} else {
				upsertSchedule.mutate({
					taskId: currentPayload.taskId,
					data: nextData,
					title: currentPayload.title
				})
			}
		} catch (error) {
			console.error('Error ending schedule from date:', error)
		}

		dismiss()
	}

	const handleRemoveSchedule = (
		currentPayload: RemoveFromScheduleSheetPayload
	) => {
		deleteSchedule.mutate(currentPayload.taskId)
		dismiss()
	}

	const handleMoveToTrash = (
		currentPayload: RemoveFromScheduleSheetPayload
	) => {
		deleteTask.mutate(currentPayload.taskId)
		dismiss()
	}

	return (
		<TrueSheet
			ref={sheetRef}
			detents={['auto']}
			cornerRadius={STYLE_VARS.radius_2xl}
			backgroundColor={theme.colors.surface}
			grabberOptions={{ color: theme.colors.mutedTextStrong }}
			onDidDismiss={close}
		>
			<View style={styles.RemoveFromScheduleSheet}>
				{payload?.hasSchedule && (
					<>
						<Pressable
							style={styles.RemoveFromScheduleSheet__item}
							onPress={() => payload && handleOnlyToday(payload)}
						>
							<Text style={styles.RemoveFromScheduleSheet__itemLabel}>
								{t('removeFromSchedule.Only today')}
							</Text>
						</Pressable>

						<Pressable
							style={styles.RemoveFromScheduleSheet__item}
							onPress={() => payload && handleFromTodayOnward(payload)}
						>
							<Text style={styles.RemoveFromScheduleSheet__itemLabel}>
								{t('removeFromSchedule.From today onward')}
							</Text>
						</Pressable>

						<Pressable
							style={styles.RemoveFromScheduleSheet__item}
							onPress={() => payload && handleRemoveSchedule(payload)}
						>
							<Text style={styles.RemoveFromScheduleSheet__itemLabel}>
								{t('removeFromSchedule.Remove schedule')}
							</Text>
						</Pressable>
					</>
				)}

				<Pressable
					style={styles.RemoveFromScheduleSheet__item}
					onPress={() => payload && handleMoveToTrash(payload)}
				>
					<Text
						style={[
							styles.RemoveFromScheduleSheet__itemLabel,
							styles.RemoveFromScheduleSheet__itemLabel_destructive
						]}
					>
						{t('removeFromSchedule.Move to trash')}
					</Text>
				</Pressable>

				<Pressable
					style={[
						styles.RemoveFromScheduleSheet__item,
						styles.RemoveFromScheduleSheet__item_cancel
					]}
					onPress={dismiss}
				>
					<Text style={styles.RemoveFromScheduleSheet__itemLabel}>
						{t('buttons.Cancel')}
					</Text>
				</Pressable>
			</View>
		</TrueSheet>
	)
}

const styles = StyleSheet.create((theme, rt) => ({
	RemoveFromScheduleSheet: {
		paddingHorizontal: STYLE_VARS.sidePadding_xl,
		paddingBottom: STYLE_VARS.sidePadding_xl,
		gap: 4
	},
	RemoveFromScheduleSheet__item: {
		paddingVertical: 14,
		paddingHorizontal: 4
	},
	RemoveFromScheduleSheet__item_cancel: {
		marginTop: 8,
		borderTopWidth: RNStyleSheet.hairlineWidth,
		borderTopColor: theme.colors.borderSubtlest,
		paddingTop: 16
	},
	RemoveFromScheduleSheet__itemLabel: {
		fontSize: 16 * rt.fontScale,
		color: theme.colors.major,
		fontWeight: '500' as const
	},
	RemoveFromScheduleSheet__itemLabel_destructive: {
		color: theme.colors.danger
	}
}))
