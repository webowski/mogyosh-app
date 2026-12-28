import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useCreateBlock } from '@/features/Block'
import { useCreateTask } from '@/features/TaskList'
import type { ExampleBlock } from '@/shared/domain/block'
import type { BlockId, TaskId } from '@/shared/domain/ids'
import type { TaskExample, TaskExampleSlug } from './EXAMPLE_TASKS'

export const useCreateTaskExample = () => {
	const { t } = useTranslation('examples')

	const createTask = useCreateTask()
	const createBlock = useCreateBlock()
	const [pendingExampleId, setPendingExampleId] =
		useState<TaskExampleSlug | null>(null)

	const createExampleBlocks = (
		blocks: ExampleBlock[],
		taskId: TaskId,
		parentId: BlockId | null = null
	) => {
		// Blocks without afterId are appended to the end, so the order is preserved
		for (const { children, ...block } of blocks) {
			const { tempId } = createBlock.mutate({
				...block,
				text_content: t(block.text_content),
				task_id: taskId,
				parent_id: parentId
			})

			// The parent is enqueued first, so it is synced before its children
			if (children?.length) {
				createExampleBlocks(children, taskId, tempId)
			}
		}
	}

	const createTaskExample = async (example: TaskExample) => {
		setPendingExampleId(example.id)

		try {
			const task = await createTask.mutateAsync({
				title: t(example.taskTitleKey)
			})

			createExampleBlocks(example.blocks, task.id)
		} catch (error) {
			console.error('Failed to create task example:', error)
		} finally {
			setPendingExampleId(null)
		}
	}

	return { createTaskExample, pendingExampleId }
}
