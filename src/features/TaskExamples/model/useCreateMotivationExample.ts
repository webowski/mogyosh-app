import { useTranslation } from 'react-i18next'

import { useBlocks, useCreateBlock } from '@/features/Block'
import { useMotivationItemId } from '@/features/Motivation'
import type { ExampleBlock } from '@/shared/domain/block'
import type { BlockId, TaskId } from '@/shared/domain/ids'
import type { MotivationExample } from './EXAMPLE_MOTIVATION'

export const useCreateMotivationExample = () => {
	const { t } = useTranslation('examples')

	const { data: motivationTaskId } = useMotivationItemId()
	// Load existing blocks first, so new blocks get a correct sort order after them
	const { isLoading: isLoadingBlocks } = useBlocks(motivationTaskId ?? null)
	const createBlock = useCreateBlock()

	const createBlocks = (
		blocks: ExampleBlock[],
		taskId: TaskId,
		parentId: BlockId | null
	) => {
		for (const block of blocks) {
			const { tempId } = createBlock.mutate({
				text_content: t(block.text_content),
				task_id: taskId,
				parent_id: parentId,
				type: block.type,
				settings: block.settings
			})

			if (block.children) createBlocks(block.children, taskId, tempId)
		}
	}

	const createMotivationExample = (example: MotivationExample) => {
		if (!motivationTaskId) return

		createBlocks(example.blocks, motivationTaskId, null)
	}

	return {
		createMotivationExample,
		isReady: Boolean(motivationTaskId) && !isLoadingBlocks
	}
}
