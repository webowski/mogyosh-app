import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Alert, Text, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'
import { scheduleOnRN } from 'react-native-worklets'

import { useNavStore } from '@/features/Navigation/model/navStore'
import { useSchedulePickerSheetStore } from '@/features/Schedule'
import { useDeleteTask, useDeleteTaskPermanently } from '@/features/TaskList'
import { TaskEntity } from '@/shared/domain/task'
import { useContextMenuStore } from '@/shared/model/contextMenu.store'
import { useTaskStore } from '@/shared/model/task.store'
import { STYLE_VARS } from '@/shared/styles/common'
import { triggerHapticLight } from '@/shared/ui/Haptic'
import { formatScheduleLabel } from '../Schedule/model/scheduleLabel'
import { useRenameTaskSheetStore } from './model/renameTaskSheet.store'

type TaskListItemProps = {
	data: TaskEntity
}

export default function TaskListItem({ data }: TaskListItemProps) {
	const router = useRouter()
	const { theme } = useUnistyles()
	const { t } = useTranslation()

	const openRenameTaskSheet = useRenameTaskSheetStore((store) => store.open)
	const setSelectedTaskId = useTaskStore((store) => store.setSelectedTaskId)
	const setSwipeRoute = useNavStore((store) => store.setSwipeRoute)
	const openContextMenu = useContextMenuStore((store) => store.openContextMenu)
	const openSchedulePickerSheet = useSchedulePickerSheetStore(
		(store) => store.open
	)
	const deleteTaskPermanentlyMutation = useDeleteTaskPermanently()
	const deleteTaskMutation = useDeleteTask()

	const isDeleted = data.lifecycle === 'd'

	const handlePress = () => {
		setSelectedTaskId(data.id)
		setSwipeRoute('task')
		router.push('/task')
	}

	const handleDeletePermanently = () => {
		Alert.alert(
			t('alert.Delete forever title'),
			t('alert.Delete forever description', { title: data.title }),
			[
				{ text: t('buttons.Cancel'), style: 'cancel' },
				{
					text: t('buttons.Delete forever'),
					style: 'destructive',
					onPress: () => {
						deleteTaskPermanentlyMutation.mutate(data.id)
					}
				}
			]
		)
	}

	const handleOpenContextMenu = (positionX: number, positionY: number) => {
		triggerHapticLight()

		if (isDeleted) {
			const menuItems = [
				{
					title: t('contextMenu.Delete forever'),
					onPress: handleDeletePermanently,
					destructive: true
				}
			]

			openContextMenu({ x: positionX, y: positionY }, menuItems)
			return
		}

		const menuItems = [
			{
				title: t('contextMenu.Schedule'),
				onPress: () =>
					openSchedulePickerSheet({
						taskId: data.id,
						title: data.title,
						scheduleData: data.schedule?.schedule ?? null
					})
			},
			{
				title: t('contextMenu.Rename'),
				onPress: () =>
					openRenameTaskSheet({ taskId: data.id, title: data.title })
			},
			{
				title: t('contextMenu.Delete'),
				onPress: () => {
					deleteTaskMutation.mutate(data.id)
				},
				destructive: true
			}
		]

		openContextMenu({ x: positionX, y: positionY }, menuItems)
	}

	const tapGesture = Gesture.Tap().onEnd(() => {
		scheduleOnRN(handlePress)
	})

	const longPressGesture = Gesture.LongPress()
		.minDuration(500)
		.onStart((event) => {
			'worklet'
			scheduleOnRN(handleOpenContextMenu, event.absoluteX, event.absoluteY)
		})

	const composedGesture = Gesture.Race(longPressGesture, tapGesture)

	return (
		<Animated.View
			layout={LinearTransition.duration(250)}
			exiting={FadeOut.duration(200)}
		>
			<GestureDetector gesture={composedGesture}>
				<View style={styles.taskListItem}>
					<Text
						style={{
							fontSize: 15,
							fontWeight: '500',
							color: theme.colors.major
						}}
					>
						{data.title}
					</Text>
					{data.schedule && (
						<Text
							style={{
								fontSize: 12,
								color: theme.colors.mutedTextStrong,
								marginTop: 4
							}}
						>
							{formatScheduleLabel(data.schedule.schedule)}
						</Text>
					)}
				</View>
			</GestureDetector>
		</Animated.View>
	)
}

const styles = StyleSheet.create((theme, rt) => ({
	taskListItem: {
		padding: 12,
		backgroundColor: theme.colors.surface,
		borderRadius: STYLE_VARS.radius_md,
		boxShadow: theme.colors.shadeCard
	}
}))
