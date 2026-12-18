import { minutesToMilliseconds } from 'date-fns'

import type { BlockSettings, BlockType } from '@/shared/domain/block'

type TaskExampleBlock = {
	text_content: string
	type: BlockType
	settings?: BlockSettings
}

export type TaskExample = {
	id: string
	titleKey: string
	descriptionKey: string
	taskTitleKey: string
	blocks: TaskExampleBlock[]
}

const WORKOUT_REST_BLOCK: TaskExampleBlock = {
	text_content: 'workout.rest',
	type: 't',
	settings: { duration: minutesToMilliseconds(2), timerDirection: 'decreasing' }
}

export const EXAMPLE_TASKS: TaskExample[] = [
	{
		id: 'workout',
		titleKey: 'workout.title',
		descriptionKey: 'workout.description',

		taskTitleKey: 'workout.taskTitle',
		blocks: [
			{ text_content: 'workout.warmUp', type: 'h2' },
			{
				text_content: 'workout.run',
				type: 't',
				settings: { duration: minutesToMilliseconds(5) }
			},
			{
				text_content: 'workout.stretching',
				type: 'ul',
				settings: { checkable: true }
			},

			{ text_content: 'workout.pullUps', type: 'h2' },
			{
				text_content: 'workout.set1',
				type: 'c',
				settings: {
					count: 10,
					checkable: true,
					journaled: true,
					in_stats: true
				}
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set2',
				type: 'c',
				settings: { count: 8, checkable: true }
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set3',
				type: 'c',
				settings: { count: 6, checkable: true }
			},
			WORKOUT_REST_BLOCK,

			{ text_content: 'workout.frontPulldown', type: 'h2' },
			{
				text_content: 'workout.set1',
				type: 'c',
				settings: {
					value: 50,
					units: 'kg',
					count: 10,
					checkable: true,
					journaled: true,
					in_stats: true
				}
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set2',
				type: 'c',
				settings: { value: 50, units: 'kg', count: 8, checkable: true }
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set3',
				type: 'c',
				settings: { value: 50, units: 'kg', count: 6, checkable: true }
			},
			WORKOUT_REST_BLOCK,

			{ text_content: 'workout.latPulldown', type: 'h2' },
			{
				text_content: 'workout.set1',
				type: 'c',
				settings: {
					value: 50,
					units: 'kg',
					count: 10,
					checkable: true,
					journaled: true,
					in_stats: true
				}
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set2',
				type: 'c',
				settings: { value: 50, units: 'kg', count: 8, checkable: true }
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set3',
				type: 'c',
				settings: { value: 50, units: 'kg', count: 6, checkable: true }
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
				type: 'h3'
			},
			{
				text_content: 'shopping.Oranges',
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
				text_content: 'shopping.Chicken',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'shopping.Tea',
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
			}
		]
	},
	{
		id: 'recipe',
		titleKey: 'recipe.title',
		descriptionKey: 'recipe.description',
		taskTitleKey: 'recipe.taskTitle',
		blocks: [
			{
				text_content: 'recipe.Ingredients',
				type: 'h2'
			},
			{
				text_content: 'recipe.Steak',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'recipe.Butter',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'recipe.Garlic',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'recipe.Rosemary',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'recipe.VegetableOil',
				type: 'ul',
				settings: { checkable: true }
			},
			{
				text_content: 'recipe.SaltPepper',
				type: 'ul',
				settings: { checkable: true }
			},

			{ text_content: 'recipe.Cooking', type: 'h2' },
			{ text_content: 'recipe.DrySeason', type: 'ul' },
			{ text_content: 'recipe.HeatPan', type: 'ul' },
			{
				text_content: 'recipe.Roast1',
				type: 't',
				settings: {
					duration: minutesToMilliseconds(3),
					timerDirection: 'decreasing'
				}
			},
			{
				text_content: 'recipe.Roast2',
				type: 't',
				settings: {
					duration: minutesToMilliseconds(3),
					timerDirection: 'decreasing'
				}
			},
			{ text_content: 'recipe.ReduceHeat', type: 'ul' },
			{ text_content: 'recipe.AddButterGarlicRosemary', type: 'ul' },
			{ text_content: 'recipe.Baste', type: 'ul' },
			{
				text_content: 'recipe.FinishCooking',
				type: 't',
				settings: {
					duration: minutesToMilliseconds(5),
					timerDirection: 'decreasing'
				}
			},
			{ text_content: 'recipe.Rest', type: 'ul' }
		]
	}
]
