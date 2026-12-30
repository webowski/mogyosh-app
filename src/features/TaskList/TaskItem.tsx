import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { format } from 'date-fns'
import { useRouter } from 'expo-router'
import { PropsWithChildren } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
	FadeIn,
	FadeOut,
	LayoutAnimationConfig,
	LinearTransition,
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from 'react-native-reanimated'
import { StyleSheet } from 'react-native-unistyles'
import { scheduleOnRN } from 'react-native-worklets'

import { useNavStore } from '@/features/Navigation/model/navStore'
import {
	getScheduleTimesForDate,
	useAddScheduleException,
	useRemoveScheduleException,
	useSchedulePickerSheetStore
} from '@/features/Schedule'
import { useCategoriesStore } from '@/features/TaskList/model/categoriesStore'
import {
	isByTime,
	isTaskCompletedOnDate,
	makeCategoryPath
} from '@/features/TaskList/model/task.utils'
import { useSettingsStore } from '@/services/settings/model/settingsStore'
import type { TaskEntity } from '@/shared/domain/task'
import { formatTime } from '@/shared/lib/time'
import { useCalendarStore } from '@/shared/model/calendar.store'
import { useContextMenuStore } from '@/shared/model/contextMenu.store'
import { useTaskStore } from '@/shared/model/task.store'
import { STYLE_VARS } from '@/shared/styles/common'
import CircleProgress from '@/shared/ui/CircleProgress'
import { triggerHapticLight } from '@/shared/ui/Haptic'
import { showUndoToast } from '@/shared/ui/Toast/UndoToast'
import { useRemoveFromScheduleSheetStore } from './model/removeFromScheduleSheet.store'
import { useRenameTaskSheetStore } from './model/renameTaskSheet.store'
import { useTaskListViewStore } from './model/taskListView.store'
import { useDeleteTask } from './model/useDeleteTask'
import { useTaskProgress } from './model/useTaskProgress'
import { useUpdateTaskState } from './model/useUpdateTaskState'

const DELETE_THRESHOLD = -80
const DELETE_ZONE_WIDTH = 72

const COMPLETE_THRESHOLD = 60
const COMPLETE_ZONE_WIDTH = 52

type TaskItemProps = {
	data: TaskEntity
	onDelete?: (id: string) => void
	onComplete?: (id: string) => void
} & PropsWithChildren

export default function TaskItem({
	data,
	children,
	onDelete,
	onComplete
}: TaskItemProps) {
	const { t } = useTranslation()
	const router = useRouter()
	const categoryMap = useCategoriesStore((store) => store.entities)
	const setSelectedTaskId = useTaskStore((store) => store.setSelectedTaskId)
	const setSwipeRoute = useNavStore((store) => store.setSwipeRoute)
	const hourFormat = useSettingsStore((store) => store.hourFormat)
	const isSortMode = useTaskListViewStore((store) => store.isSortMode)
	const openContextMenu = useContextMenuStore((store) => store.openContextMenu)
	const { data: progressData } = useTaskProgress(data.id)
	const deleteTaskMutation = useDeleteTask()
	const updateTaskStateMutation = useUpdateTaskState()
	const openRenameTaskSheet = useRenameTaskSheetStore((store) => store.open)
	const openSchedulePickerSheet = useSchedulePickerSheetStore(
		(store) => store.open
	)
	const openRemoveFromScheduleSheet = useRemoveFromScheduleSheetStore(
		(store) => store.open
	)
	const removeScheduleException = useRemoveScheduleException()

	// Shared values for swipe animation
	const translateX = useSharedValue(0)
	const itemHeight = useSharedValue(0)
	const deleteOpacity = useSharedValue(0)
	const completeOpacity = useSharedValue(0)

	const deleteTask = () => {
		deleteTaskMutation.mutate(data.id)
		onDelete?.(data.id)
	}

	const addScheduleException = useAddScheduleException()
	const selectedDate = useCalendarStore((store) => store.selectedDate)

	const dateString = format(selectedDate, 'yyyy-MM-dd')

	const isByTimeBool = isByTime(data, dateString)

	const scheduleTimesForDate = data.schedule
		? getScheduleTimesForDate(data.schedule.schedule, dateString)
		: []

	const primaryTime =
		scheduleTimesForDate.find((slot) => slot.time)?.time ?? null

	const isCompleted = isTaskCompletedOnDate(data.states, selectedDate)

	const skipThisDay = () => {
		if (!data.schedule) return

		addScheduleException.mutate({
			taskId: data.id,
			dateString
		})

		showUndoToast({
			title: t('removeFromSchedule.Skipped title'),
			description: t('removeFromSchedule.Skipped description', {
				title: data.title
			}),
			undoLabel: t('removeFromSchedule.Undo skip'),
			onUndo: () => {
				removeScheduleException.mutate({
					taskId: data.id,
					dateString
				})
			}
		})
	}

	const openRemoveOptions = () => {
		openRemoveFromScheduleSheet({
			taskId: data.id,
			title: data.title,
			dateString,
			hasSchedule: Boolean(data.schedule)
		})
	}

	const toggleCompleteTask = () => {
		updateTaskStateMutation.mutate({
			taskId: data.id,
			date: selectedDate,
			completed: !isCompleted
		})
		onComplete?.(data.id)
	}

	const panGesture = Gesture.Pan()
		.enabled(!isSortMode)
		.activeOffsetX([-10, 10])
		.onUpdate((event) => {
			if (event.translationX < 0) {
				// Swipe left — remove / delete zone
				translateX.set(event.translationX)
				deleteOpacity.set(
					Math.min(1, Math.abs(event.translationX) / Math.abs(DELETE_THRESHOLD))
				)
				completeOpacity.set(0)
			} else {
				// Swipe right — complete zone
				translateX.set(event.translationX)
				deleteOpacity.set(0)
				completeOpacity.set(
					Math.min(1, event.translationX / COMPLETE_THRESHOLD)
				)
			}
		})
		.onEnd((event) => {
			if (event.translationX < DELETE_THRESHOLD) {
				translateX.set(withTiming(0, { duration: 250 }))
				deleteOpacity.set(withTiming(0, { duration: 250 }))
				scheduleOnRN(openRemoveOptions)
			} else if (event.translationX > COMPLETE_THRESHOLD) {
				translateX.set(withTiming(0, { duration: 300 }))
				completeOpacity.set(withTiming(0, { duration: 300 }))
				scheduleOnRN(toggleCompleteTask)
			} else {
				translateX.set(withTiming(0, { duration: 250 }))
				deleteOpacity.set(withTiming(0, { duration: 250 }))
				completeOpacity.set(withTiming(0, { duration: 250 }))
			}
		})

	const goTaskScreen = () => {
		setSelectedTaskId(data.id)
		setSwipeRoute('task')
		router.push('/task')
	}

	const tapGesture = Gesture.Tap()
		.enabled(!isSortMode)
		.onEnd(() => {
			scheduleOnRN(goTaskScreen)
		})

	const handleOpenContextMenu = (positionX: number, positionY: number) => {
		triggerHapticLight()

		let menuItems = [
			// {
			// 	title: isCompleted
			// 		? t('contextMenu.Cancel completion')
			// 		: t('contextMenu.Completed'),
			// 	onPress: toggleCompleteTask,
			// 	destructive: false
			// },
			// {
			// 	title: t('contextMenu.Open'),
			// 	onPress: goTaskScreen
			// },

			{
				title: t('contextMenu.Schedule'),
				onPress: () =>
					openSchedulePickerSheet({
						taskId: data.id,
						title: data.title,
						scheduleData: data.schedule?.schedule ?? null
					}),
				destructive: false
			}
		]

		if (data.schedule) {
			menuItems.push({
				title: t('contextMenu.Skip this day'),
				onPress: skipThisDay,
				destructive: false
			})
		}

		menuItems.push(
			{
				title: t('buttons.Rename'),
				onPress: () =>
					openRenameTaskSheet({ taskId: data.id, title: data.title }),
				destructive: false
			},
			{
				title: t('contextMenu.Delete'),
				onPress: deleteTask,
				destructive: true
			}
		)

		openContextMenu({ x: positionX, y: positionY }, menuItems)
	}

	const longPressGesture = Gesture.LongPress()
		.enabled(!isSortMode)
		.minDuration(500)
		// .maxDistance(10)
		.onStart((event) => {
			'worklet'
			scheduleOnRN(handleOpenContextMenu, event.absoluteX, event.absoluteY)
		})

	// Combine tap and pan — pan has priority and blocks tap
	// Disabled entirely while sort mode is active: dragging is handled
	// externally by TaskDragSort's own gesture, not by this component
	const composedGesture = Gesture.Race(
		longPressGesture,
		Gesture.Exclusive(panGesture, tapGesture)
	)

	const cardAnimatedStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: translateX.get() }]
	}))

	const deleteContainerStyle = useAnimatedStyle(() => ({
		opacity: deleteOpacity.get()
	}))

	const completeContainerStyle = useAnimatedStyle(() => ({
		opacity: completeOpacity.get()
	}))

	const progress = progressData?.progress ?? 0
	const totalProgressCount = progressData?.totalCount ?? 0
	const completedProgressCount = progressData?.completedCount ?? 0

	// 	const deleteIcon = Icon.select({
	// 	ios: 'trash',
	// 	android: import('@expo/material-symbols/delete.xml')
	// })

	return (
		<Animated.View
			layout={LinearTransition.duration(250)}
			exiting={FadeOut.duration(200)}
		>
			<View style={styles.wrapper}>
				{/* Complete background */}
				<Animated.View
					style={[styles.completeBackground, completeContainerStyle]}
				>
					<Text style={styles.completeBackground__label}>Done</Text>
				</Animated.View>

				{/* Delete background */}
				<Animated.View style={[styles.deleteBackground, deleteContainerStyle]}>
					<Text style={styles.deleteBackground__label}>Delete</Text>
				</Animated.View>

				<GestureDetector gesture={composedGesture}>
					<Animated.View
						style={[
							styles.Card,
							cardAnimatedStyle
							// cardBackgroundColorStyle,
							// isCompleted && styles.card_completed
						]}
						// onLayout={(e) => {
						// 	itemHeight.value = e.nativeEvent.layout.height
						// }}
					>
						{isByTimeBool && primaryTime && (
							<Text style={styles.Card__time}>
								{formatTime(
									primaryTime.length === 5 ? `${primaryTime}:00` : primaryTime,
									hourFormat
								)}
							</Text>
						)}

						<LayoutAnimationConfig skipEntering>
							{isCompleted && (
								<Animated.View
									entering={FadeIn.duration(70)}
									exiting={FadeOut.duration(70)}
									style={styles.Card__completedIndicator}
								/>
							)}
						</LayoutAnimationConfig>

						{isSortMode && (
							<View style={{ position: 'absolute', left: -8 }}>
								<MaterialDesignIcons
									name='drag-vertical'
									size={28}
									style={{ flex: 0 }}
								/>
							</View>
						)}

						<View style={styles.Card__columns}>
							<View
								style={[
									styles.Card__header,
									{ paddingTop: isByTimeBool ? 14 : 0 }
								]}
							>
								{data.category && (
									<Text style={styles.Card__category}>
										{makeCategoryPath(data.category.id, categoryMap)}
									</Text>
								)}
								<Text style={styles.Card__title}>{data.title}</Text>
							</View>
							{/* <View></View> */}
							{totalProgressCount > 0 && (
								<View style={styles.Card__dashboard}>
									<CircleProgress
										progress={progress}
										value={`${completedProgressCount}/${totalProgressCount}`}
									/>
								</View>
							)}
						</View>
						{children}
					</Animated.View>
				</GestureDetector>
			</View>
		</Animated.View>
	)
}

const styles = StyleSheet.create((theme, rt) => ({
	wrapper: {
		position: 'relative',
		// overflow: 'hidden',
		borderRadius: STYLE_VARS.radius_sm
	},

	completeBackground: {
		position: 'absolute',
		left: 0,
		top: 0,
		bottom: 0,
		width: COMPLETE_ZONE_WIDTH,
		backgroundColor: theme.colors.success,
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: STYLE_VARS.radius_sm,
		opacity: 0
	},

	completeBackground__label: {
		color: theme.colors.inverse,
		fontSize: 12 * rt.fontScale,
		fontWeight: '600' as const
	},

	deleteBackground: {
		position: 'absolute',
		right: 0,
		top: 0,
		bottom: 0,
		width: DELETE_ZONE_WIDTH,
		backgroundColor: theme.colors.danger,
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: STYLE_VARS.radius_sm,
		opacity: 0
	},

	deleteBackground__label: {
		color: theme.colors.inverse,
		fontSize: 12 * rt.fontScale,
		fontWeight: '600' as const
	},

	Card: {
		paddingHorizontal: 13,
		paddingVertical: 13,
		backgroundColor: theme.colors.surface,
		boxShadow: theme.colors.shadeCard,
		borderRadius: STYLE_VARS.radius_sm,
		gap: 8
	},

	// card_completed: {
	// 	backgroundColor: theme.colors.surfaceSubtle
	// },

	Card__completedIndicator: {
		position: 'absolute',
		left: 0,
		top: 0,
		bottom: 0,
		width: 3,
		backgroundColor: theme.colors.success,
		borderTopLeftRadius: STYLE_VARS.radius_sm,
		borderBottomLeftRadius: STYLE_VARS.radius_sm
	},

	Card__header: {
		maxWidth: '100%'
	},

	Card__columns: {
		flexDirection: 'row',
		gap: 12,
		justifyContent: 'space-between'
		// justifyContent: 'flex-start'
	},
	Card__category: {
		color: theme.colors.mutedTextStrong,
		fontSize: 13 * rt.fontScale,
		lineHeight: 13 * rt.fontScale * 1.2
		// letterSpacing: (14 / 100) * -1
	},
	Card__title: {
		color: theme.colors.major,
		fontSize: 15 * rt.fontScale,
		fontWeight: '600' as const
		// letterSpacing: (16 / 100) * -1
	},
	Card__time: {
		fontSize: 12 * rt.fontScale,
		fontWeight: '500' as const,
		position: 'absolute',
		top: 0,
		left: 0,
		color: theme.colors.minor,
		backgroundColor: theme.colors.mutedSubtlestFill,
		borderTopLeftRadius: STYLE_VARS.radius_sm,
		borderBottomRightRadius: STYLE_VARS.radius_sm,
		paddingVertical: 2,
		paddingRight: 10,
		paddingLeft: 13
	},

	Card__dashboard: {
		flexDirection: 'row',
		gap: 12
	}
}))
