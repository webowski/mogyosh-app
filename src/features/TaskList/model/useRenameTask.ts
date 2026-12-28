import { useMutation, useQueryClient } from '@tanstack/react-query'

import { rescheduleTaskNotifications } from '@/services/Notifications'
import type { TaskId } from '@/shared/domain/ids'
import type { TaskEntity } from '@/shared/domain/task'
import { taskAPI } from '../repository/task.api'
import type { TaskCategoryGroupEntity, TaskSection } from './task.types'

type RenameTaskParams = {
	taskId: TaskId
	title: string
}

export const useRenameTask = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: async ({ taskId, title }: RenameTaskParams) => {
			await taskAPI.updateTaskTitle(taskId, title)

			// Scheduled notifications keep the old title until rescheduled
			const task = await taskAPI.getTaskById(taskId)
			if (!task?.schedule) return

			try {
				await rescheduleTaskNotifications({
					taskId,
					title,
					scheduleData: task.schedule.schedule
				})
			} catch (error) {
				console.warn('Error rescheduling notifications:', error)
			}
		},
		onMutate: async ({ taskId, title }) => {
			const queryKeys = [
				['task', taskId],
				['tasks'],
				['tasks-grouped'],
				['tasks-by-category']
			]

			await Promise.all(
				queryKeys.map((queryKey) => queryClient.cancelQueries({ queryKey }))
			)

			const previousData = queryKeys.flatMap((queryKey) =>
				queryClient.getQueriesData({ queryKey })
			)

			const rename = (task: TaskEntity) =>
				task.id === taskId ? { ...task, title } : task

			const renameInGroups = (
				groups: TaskCategoryGroupEntity[]
			): TaskCategoryGroupEntity[] =>
				groups.map((group) => ({
					...group,
					tasks: group.tasks.map(rename),
					children: group.children && renameInGroups(group.children)
				}))

			queryClient.setQueryData<TaskEntity | null>(
				['task', taskId],
				(task) => task && rename(task)
			)
			queryClient.setQueriesData<TaskEntity[]>(
				{ queryKey: ['tasks'] },
				(tasks) => tasks?.map(rename)
			)
			queryClient.setQueriesData<TaskSection[]>(
				{ queryKey: ['tasks-grouped'] },
				(sections) =>
					sections?.map((section) => ({
						...section,
						data: section.data.map(rename)
					}))
			)
			queryClient.setQueriesData<TaskCategoryGroupEntity[]>(
				{ queryKey: ['tasks-by-category'] },
				(groups) => groups && renameInGroups(groups)
			)

			return { previousData }
		},
		onError: (error, _variables, context) => {
			console.error('Error renaming task:', error)

			context?.previousData.forEach(([queryKey, data]) => {
				queryClient.setQueryData(queryKey, data)
			})
		},
		onSettled: (_data, _error, { taskId }) => {
			queryClient.invalidateQueries({ queryKey: ['task', taskId] })
			queryClient.invalidateQueries({ queryKey: ['tasks'] })
			queryClient.invalidateQueries({ queryKey: ['tasks-grouped'] })
			queryClient.invalidateQueries({ queryKey: ['tasks-by-category'] })
			queryClient.invalidateQueries({ queryKey: ['tasks-by-date'] })
		}
	})
}
