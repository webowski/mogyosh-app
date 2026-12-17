import { minutesToMilliseconds, secondsToMilliseconds } from 'date-fns'

import type { BlockSettings, BlockType } from '@/shared/domain/block'

export type TaskExampleId = 'workout' | 'shopping' | 'recipe'

type TaskExampleBlock = {
	text_content: string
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

export const EXAMPLE_TASKS: TaskExample[] = [
	{
		id: 'workout',
		titleKey: 'workout.title',
		descriptionKey: 'workout.description',
		taskTitleKey: 'workout.taskTitle',
		blocks: [
			{ text_content: 'workout.squats', type: 'p' },
			{
				text_content: 'workout.rest',
				type: 't',
				settings: { duration: secondsToMilliseconds(30) }
			},
			{ text_content: 'workout.pushUps', type: 'p' },
			{
				text_content: 'workout.rest',
				type: 't',
				settings: { duration: secondsToMilliseconds(30) }
			},
			{
				text_content: 'workout.plank',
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
				text_content: 'shopping.Groceries',
				type: 'h3',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Tomatoes',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Tomatoes',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Cucumbers',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Parsley',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Cabbage',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Oranges',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Meat',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Bay leaf',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Salt',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Tea',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Butter',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Sour cream',
				type: 'ul',
				settings: { checkable: true }
			},
			{ text_content: 'shopping.Household goods', type: 'h3' },
			{
				text_content: 'shopping.Toothpaste',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Washing powder',
				type: 'ul',
				settings: { checkable: true }
			},
			{ text_content: 'shopping.Supplements, medications', type: 'h3' },
			{
				text_content: 'shopping.Vitamin D',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Chlorhexidine 0.05',
				type: 'ul',
				settings: { checkable: true }
			}
		]
	},
	{
		id: 'recipe',
		titleKey: 'recipe.title',
		descriptionKey: 'recipe.description',
		taskTitleKey: 'recipe.taskTitle',
		blocks: [
			{ text_content: 'recipe.ingredients', type: 'h3' },
			{ text_content: 'recipe.spaghetti', type: 'ul' },
			{ text_content: 'recipe.tomatoes', type: 'ul' },
			{ text_content: 'recipe.garlic', type: 'ul' },
			{ text_content: 'recipe.oliveOil', type: 'ul' },
			{ text_content: 'recipe.cooking', type: 'h3' },
			{
				text_content: 'recipe.boilPasta',
				type: 't',
				settings: { duration: minutesToMilliseconds(9) }
			}
		]
	}
]
