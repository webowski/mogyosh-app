import { minutesToMilliseconds, secondsToMilliseconds } from 'date-fns'

import type {
	BlockSettings,
	BlockType,
	CountUnits,
	ValueUnits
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

const REST_DURATION_MS = secondsToMilliseconds(30)

const restBlock: TaskExampleBlock = {
	textKey: 'workout.rest',
	type: 't',
	settings: {
		checkable: true,
		duration: REST_DURATION_MS,
		timerDirection: 'decreasing'
	}
}

const createCheckableBlock = (textKey: string): TaskExampleBlock => ({
	textKey,
	type: 'p',
	settings: { checkable: true }
})

const createStepTimerBlock = (
	textKey: string,
	minutes: number
): TaskExampleBlock => ({
	textKey,
	type: 't',
	settings: {
		checkable: true,
		duration: minutesToMilliseconds(minutes),
		timerDirection: 'decreasing'
	}
})

const createJournaledCounterBlock = (
	textKey: string,

	counterValue: number,
	units: ValueUnits,
	goal: number,

	count: number,
	countUnits: CountUnits,
	countGoal: number
): TaskExampleBlock => ({
	textKey,
	type: 'c',
	settings: {
		checkable: true,
		journaled: true,
		in_stats: true,

		value: counterValue,
		units: units,
		goal: goal,

		count: count,
		countUnits: countUnits,
		countGoal: countGoal
	}
})

export const EXAMPLE_TASKS: TaskExample[] = [
	{
		id: 'workout',
		titleKey: 'workout.title',
		descriptionKey: 'workout.description',
		taskTitleKey: 'workout.taskTitle',
		blocks: [
			createCheckableBlock('workout.squats'),
			restBlock,
			createCheckableBlock('workout.pushUps'),
			restBlock,
			{
				textKey: 'workout.plank',
				type: 't',
				settings: {
					checkable: true,
					duration: secondsToMilliseconds(60),
					timerDirection: 'decreasing'
				}
			}
		]
	},
	{
		id: 'shopping',
		titleKey: 'shopping.title',
		descriptionKey: 'shopping.description',
		taskTitleKey: 'shopping.taskTitle',
		blocks: [
			{ textKey: 'shopping.Groceries', type: 'h3' },
			createCheckableBlock('shopping.Tomatoes'),
			createCheckableBlock('shopping.Cucumbers'),
			createCheckableBlock('shopping.Parsley'),
			createCheckableBlock('shopping.Cabbage'),
			createCheckableBlock('shopping.Oranges'),
			createCheckableBlock('shopping.Meat'),
			createCheckableBlock('shopping.Bay leaf'),
			createCheckableBlock('shopping.Salt'),
			createCheckableBlock('shopping.Tea'),
			createCheckableBlock('shopping.Butter'),
			createCheckableBlock('shopping.Sour cream'),
			{ textKey: 'shopping.Household goods', type: 'h3' },
			createCheckableBlock('shopping.Toothpaste'),
			createCheckableBlock('shopping.Washing powder'),
			{ textKey: 'shopping.Supplements, medications', type: 'h3' },
			createCheckableBlock('shopping.Vitamin D'),
			createCheckableBlock('shopping.Chlorhexidine 0.05')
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
			createStepTimerBlock('recipe.boilPasta', 9)
		]
	}
]
