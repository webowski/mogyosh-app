import { minutesToMilliseconds, secondsToMilliseconds } from 'date-fns'

import type {
	BlockSettings,
	BlockType,
	CommonBlockSettings,
	CounterBlockSettings,
	LinkBlockSettings,
	StopwatchBlockSettings,
	TimerBlockSettings
} from '@/shared/domain/block'

export type TaskExampleId = 'workout' | 'shopping' | 'recipe'

type TaskExampleBlock = {
	textKey: string
	type: BlockType
	settings?: BlockSettings
}

export type TaskExample = {
	id: TaskExampleId
	titleKey: string
	descriptionKey: string
	taskTitleKey: string
	blocks: TaskExampleBlock[]
}

type BlockSettingsByType = {
	t: TimerBlockSettings
	sw: StopwatchBlockSettings
	c: CounterBlockSettings
	lnk: LinkBlockSettings
}

// Allowed keys depend on the block type
type BlockDataParameters = {
	[Type in BlockType]: {
		textKey: string
		type: Type
	} & (Type extends keyof BlockSettingsByType
		? BlockSettingsByType[Type]
		: CommonBlockSettings)
}[BlockType]

const DEFAULT_BLOCK_SETTINGS = new Map<BlockType, BlockSettings>([
	['p', { checkable: true }],
	['t', { checkable: true, timerDirection: 'decreasing' }],
	['c', { checkable: true, journaled: true, in_stats: true }]
])

const createBlockData = ({
	textKey,
	type,
	...customSettings
}: BlockDataParameters): TaskExampleBlock => {
	const settings: BlockSettings = {
		...DEFAULT_BLOCK_SETTINGS.get(type),
		...customSettings
	}

	return {
		textKey,
		type,
		...(Object.keys(settings).length > 0 && { settings })
	}
}

const restBlock = createBlockData({
	textKey: 'workout.rest',
	type: 't',
	duration: secondsToMilliseconds(30)
})

export const EXAMPLE_TASKS: TaskExample[] = [
	{
		id: 'workout',
		titleKey: 'workout.title',
		descriptionKey: 'workout.description',
		taskTitleKey: 'workout.taskTitle',
		blocks: [
			createBlockData({ textKey: 'workout.squats', type: 'p' }),
			restBlock,
			createBlockData({ textKey: 'workout.pushUps', type: 'p' }),
			restBlock,
			createBlockData({
				textKey: 'workout.plank',
				type: 't',
				duration: secondsToMilliseconds(60)
			})
		]
	},
	{
		id: 'shopping',
		titleKey: 'shopping.title',
		descriptionKey: 'shopping.description',
		taskTitleKey: 'shopping.taskTitle',
		blocks: [
			{ textKey: 'shopping.Groceries', type: 'h3' },
			createBlockData({ textKey: 'shopping.Tomatoes', type: 'p' }),
			createBlockData({ textKey: 'shopping.Cucumbers', type: 'p' }),
			createBlockData({ textKey: 'shopping.Parsley', type: 'p' }),
			createBlockData({ textKey: 'shopping.Cabbage', type: 'p' }),
			createBlockData({ textKey: 'shopping.Oranges', type: 'p' }),
			createBlockData({ textKey: 'shopping.Meat', type: 'p' }),
			createBlockData({ textKey: 'shopping.Bay leaf', type: 'p' }),
			createBlockData({ textKey: 'shopping.Salt', type: 'p' }),
			createBlockData({ textKey: 'shopping.Tea', type: 'p' }),
			createBlockData({ textKey: 'shopping.Butter', type: 'p' }),
			createBlockData({ textKey: 'shopping.Sour cream', type: 'p' }),
			{ textKey: 'shopping.Household goods', type: 'h3' },
			createBlockData({ textKey: 'shopping.Toothpaste', type: 'p' }),
			createBlockData({ textKey: 'shopping.Washing powder', type: 'p' }),
			{ textKey: 'shopping.Supplements, medications', type: 'h3' },
			createBlockData({ textKey: 'shopping.Vitamin D', type: 'p' }),
			createBlockData({ textKey: 'shopping.Chlorhexidine 0.05', type: 'p' })
		]
	},
	{
		id: 'recipe',
		titleKey: 'recipe.title',
		descriptionKey: 'recipe.description',
		taskTitleKey: 'recipe.taskTitle',
		blocks: [
			{ textKey: 'recipe.ingredients', type: 'h3' },
			{ textKey: 'recipe.spaghetti', type: 'ul' },
			{ textKey: 'recipe.tomatoes', type: 'ul' },
			{ textKey: 'recipe.garlic', type: 'ul' },
			{ textKey: 'recipe.oliveOil', type: 'ul' },
			{ textKey: 'recipe.cooking', type: 'h3' },
			createBlockData({
				textKey: 'recipe.boilPasta',
				type: 't',
				duration: minutesToMilliseconds(9)
			})
		]
	}
]
