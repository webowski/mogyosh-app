import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useCreateBlock } from '@/features/Block'
import { useCreateTask } from '@/features/TaskList'
import type { TaskExample, TaskExampleSlug } from './EXAMPLE_TASKS'

export const useCreateTaskExample = () => {
	const { t } = useTranslation('examples')

	const createTask = useCreateTask()
	const createBlock = useCreateBlock()
	const [pendingExampleId, setPendingExampleId] =
		useState<TaskExampleSlug | null>(null)

	const createTaskExample = async (example: TaskExample) => {
		setPendingExampleId(example.id)

		try {
			const task = await createTask.mutateAsync({
				title: t(example.taskTitleKey)
			})

			// Blocks without afterId are appended to the end, so the order is preserved
			for (const block of example.blocks) {
				createBlock.mutate({
					text_content: t(block.text_content),
					task_id: task.id,
					type: block.type,
					settings: block.settings
				})
			}
		} catch (error) {
			console.error('Failed to create task example:', error)
		} finally {
			setPendingExampleId(null)
		}
	}

	return { createTaskExample, pendingExampleId }
}
