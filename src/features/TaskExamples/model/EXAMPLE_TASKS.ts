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
	['p', { checkable: false }],
	['t', { checkable: false, timerDirection: 'decreasing' }],
	['c', { checkable: true, journaled: false, in_stats: false }]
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

export const EXAMPLE_TASKS: TaskExample[] = [
	{
		id: 'workout',
		titleKey: 'workout.title',
		descriptionKey: 'workout.description',
		taskTitleKey: 'workout.taskTitle',
		blocks: [
			{ textKey: 'workout.squats', type: 'p' },
			{
				textKey: 'workout.rest',
				type: 't',
				settings: { duration: secondsToMilliseconds(30) }
			},
			{ textKey: 'workout.pushUps', type: 'p' },
			{
				textKey: 'workout.rest',
				type: 't',
				settings: { duration: secondsToMilliseconds(30) }
			},
			{
				textKey: 'workout.plank',
				type: 't',
				settings: { duration: secondsToMilliseconds(60) }
			}
		]
	},
	{
		id: 'shopping',
		titleKey: 'shopping.title',
		descriptionKey: 'shopping.description',
		taskTitleKey: 'shopping.taskTitle',
		blocks: [
			{
				textKey: 'shopping.Groceries',
				type: 'h3',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Tomatoes',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Tomatoes',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Cucumbers',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Parsley',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Cabbage',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Oranges',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Meat',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Bay leaf',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Salt',
				type: 'ul',
				settings: { checkable: true }
			},
			{ textKey: 'shopping.Tea', type: 'ul', settings: { checkable: true } },
			{
				textKey: 'shopping.Butter',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				textKey: 'shopping.Sour cream',
				type: 'ul',
				settings: { checkable: true }
			},
			{ textKey: 'shopping.Household goods', type: 'h3' },
			{ textKey: 'shopping.Toothpaste', type: 'ul' },
			{ textKey: 'shopping.Washing powder', type: 'ul' },
			{ textKey: 'shopping.Supplements, medications', type: 'h3' },
			{ textKey: 'shopping.Vitamin D', type: 'ul' },
			{ textKey: 'shopping.Chlorhexidine 0.05', type: 'ul' }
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
			{
				textKey: 'recipe.boilPasta',
				type: 't',
				settings: { duration: minutesToMilliseconds(9) }
			}
		]
	}
]
