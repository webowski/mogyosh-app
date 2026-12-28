import { ExampleBlock } from '@/shared/domain/block'
import { minutesToMilliseconds } from 'date-fns'

export type TaskExampleSlug = string

export type TaskExample = {
	id: TaskExampleSlug
	titleKey: string
	descriptionKey: string
	taskTitleKey: string
	blocks: ExampleBlock[]
}

const WORKOUT_REST_BLOCK: ExampleBlock = {
	text_content: 'workout.rest',
	type: 't',
	checkable: true,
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
				checkable: true
			},

			{ text_content: 'workout.pullUps', type: 'h2' },
			{
				text_content: 'workout.set1',
				type: 'c',
				checkable: true,
				journaled: true,
				in_stats: true,
				settings: {
					count: 10
				}
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set2',
				type: 'c',
				checkable: true,
				settings: { count: 8 }
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set3',
				type: 'c',
				checkable: true,
				settings: { count: 6 }
			},
			WORKOUT_REST_BLOCK,

			{ text_content: 'workout.frontPulldown', type: 'h2' },
			{
				text_content: 'workout.set1',
				type: 'c',
				checkable: true,
				journaled: true,
				in_stats: true,
				settings: {
					value: 50,
					units: 'kg',
					count: 10
				}
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set2',
				type: 'c',
				checkable: true,
				settings: { value: 50, units: 'kg', count: 8 }
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set3',
				type: 'c',
				checkable: true,
				settings: { value: 50, units: 'kg', count: 6 }
			},
			WORKOUT_REST_BLOCK,

			{ text_content: 'workout.latPulldown', type: 'h2' },
			{
				text_content: 'workout.set1',
				type: 'c',
				checkable: true,
				journaled: true,
				in_stats: true,
				settings: {
					value: 50,
					units: 'kg',
					count: 10
				}
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set2',
				type: 'c',
				checkable: true,
				settings: { value: 50, units: 'kg', count: 8 }
			},
			WORKOUT_REST_BLOCK,
			{
				text_content: 'workout.set3',
				type: 'c',
				checkable: true,
				settings: { value: 50, units: 'kg', count: 6 }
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
				checkable: true
			},
			{
				text_content: 'shopping.Tomatoes',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'shopping.Cucumbers',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'shopping.Parsley',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'shopping.Cabbage',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'shopping.Chicken',
				type: 'ul',
				checkable: true,
				children: [
					{
						text_content: 'Вложенный',
						type: 'ul',
						checkable: true
					}
				]
			},
			{
				text_content: 'shopping.Tea',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'shopping.Sour cream',
				type: 'ul',
				checkable: true
			},
			{ text_content: 'shopping.Household goods', type: 'h3' },
			{
				text_content: 'shopping.Toothpaste',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'shopping.Washing powder',
				type: 'ul',
				checkable: true
			},
			{ text_content: 'shopping.Supplements, medications', type: 'h3' },
			{
				text_content: 'shopping.Vitamin D',
				type: 'ul',
				checkable: true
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
				checkable: true
			},
			{
				text_content: 'recipe.Butter',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'recipe.Garlic',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'recipe.Rosemary',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'recipe.VegetableOil',
				type: 'ul',
				checkable: true
			},
			{
				text_content: 'recipe.SaltPepper',
				type: 'ul',
				checkable: true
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
