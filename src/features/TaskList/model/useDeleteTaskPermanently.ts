import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { TaskEntity } from '@/shared/domain/task'
import { useTaskStore } from '@/shared/model/task.store'
import { taskAPI } from '../repository/task.api'

export const useDeleteTaskPermanently = () => {
	const queryClient = useQueryClient()
	const selectedTaskId = useTaskStore((state) => state.selectedTaskId)
	const setSelectedTaskId = useTaskStore((state) => state.setSelectedTaskId)

	return useMutation({
		mutationFn: (taskId: string) => taskAPI.deleteTaskPermanently(taskId),
		onMutate: async (taskId: string) => {
			// Cancel outgoing refetches so they don't overwrite our optimistic update
			await queryClient.cancelQueries({ queryKey: ['tasks'] })

			const previousData = queryClient.getQueriesData<TaskEntity[]>({
				queryKey: ['tasks']
			})

			// Optimistically remove the task from every cached "tasks" query
			queryClient.setQueriesData<TaskEntity[]>(
				{ queryKey: ['tasks'] },
				(oldData) => oldData?.filter((task) => task.id !== taskId)
			)

			return { previousData }
		},
		onSuccess: (_, taskId) => {
			if (selectedTaskId === taskId) {
				setSelectedTaskId(null)
			}

			queryClient.removeQueries({ queryKey: ['task', taskId] })

			queryClient.invalidateQueries({ queryKey: ['tasks'] })
			queryClient.invalidateQueries({ queryKey: ['tasks-grouped'] })
			queryClient.invalidateQueries({ queryKey: ['tasksCountByPeriod'] })
			queryClient.invalidateQueries({ queryKey: ['tasksCountByDay'] })
		},
		onError: (error, _taskId, context) => {
			console.error('Error permanently deleting task:', error)

			context?.previousData.forEach(([queryKey, data]) => {
				queryClient.setQueryData(queryKey, data)
			})
		}
	})
}
