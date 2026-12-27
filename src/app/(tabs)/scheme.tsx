import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, Text, useWindowDimensions } from 'react-native'

import { MindMap } from '@/features/MindMap/MindMap'
import type { MindMapNode } from '@/features/MindMap/model/types'
import { useNavStore } from '@/features/Navigation/model/navStore'
import { useTasksByCategory } from '@/features/TaskList'
import { useRenameTaskSheetStore } from '@/features/TaskList/model/renameTaskSheet.store'
import type { TaskCategoryGroupEntity } from '@/features/TaskList/model/task.types'
import type { TaskId } from '@/shared/domain/ids'
import { useContextMenuStore } from '@/shared/model/contextMenu.store'
import { useLangStore } from '@/shared/model/lang.store'
import { useTaskStore } from '@/shared/model/task.store'
import { triggerHapticLight } from '@/shared/ui/Haptic'

function mapCategoryGroupToMindMapNode(
	group: TaskCategoryGroupEntity
): MindMapNode {
	const children: MindMapNode[] = []

	if (group.children) {
		for (const child of group.children) {
			children.push(mapCategoryGroupToMindMapNode(child))
		}
	}

	for (const task of group.tasks) {
		children.push({
			id: task.id,
			label: task.title,
			type: 'task'
		})
	}

	const isSubcategory =
		group.category.parent_id !== null && group.category.parent_id !== undefined

	return {
		id: group.category.id,
		label: group.category.name,
		type: isSubcategory ? 'subcategory' : 'category',
		children: children.length > 0 ? children : undefined
	}
}

function buildMindMapData(groups: TaskCategoryGroupEntity[]): MindMapNode {
	const children = groups.map(mapCategoryGroupToMindMapNode)
	const { t } = useLangStore.getState()

	return {
		id: 'root',
		label: t('screen.scheme.label.All Tasks'),
		type: 'root',
		children: children.length > 0 ? children : undefined
	}
}

export default function SchemeScreen() {
	const router = useRouter()
	const { t } = useTranslation()
	const { width, height } = useWindowDimensions()
	const { data: groups, isLoading, error } = useTasksByCategory()

	const setSelectedTaskId = useTaskStore((store) => store.setSelectedTaskId)
	const setSwipeRoute = useNavStore((store) => store.setSwipeRoute)
	const openContextMenu = useContextMenuStore((store) => store.openContextMenu)
	const openRenameTaskSheet = useRenameTaskSheetStore((store) => store.open)

	const handleTaskPress = (taskId: string) => {
		setSelectedTaskId(taskId)
		setSwipeRoute('task')
		router.push('/task')
	}

	const handleTaskLongPress = (
		taskId: string,
		positionX: number,
		positionY: number
	) => {
		const findTask = (
			categoryGroups: TaskCategoryGroupEntity[]
		): TaskCategoryGroupEntity['tasks'][number] | undefined => {
			for (const group of categoryGroups) {
				const task =
					group.tasks.find((item) => item.id === taskId) ??
					findTask(group.children ?? [])

				if (task) return task
			}
		}

		const task = findTask(groups ?? [])
		if (!task) return

		triggerHapticLight()
		openContextMenu({ x: positionX, y: positionY }, [
			{
				title: t('buttons.Rename'),
				onPress: () =>
					openRenameTaskSheet({ taskId: taskId as TaskId, title: task.title })
			}
		])
	}

	if (isLoading) {
		return <ActivityIndicator />
	}

	if (error) {
		return <Text>Error loading data</Text>
	}

	const mindMapData = buildMindMapData(groups ?? [])

	return (
		<MindMap
			data={mindMapData}
			width={width}
			height={height - 94 - 43}
			onTaskPress={handleTaskPress}
			onTaskLongPress={handleTaskLongPress}
		/>
	)
}
