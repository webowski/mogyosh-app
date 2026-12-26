import { ExampleBlock } from '@/shared/domain/block'

export type MotivationExample = {
	id: string
	titleKey: string
	descriptionKey: string
	blocks: ExampleBlock[]
}

export const EXAMPLE_MOTIVATION: MotivationExample = {
	id: 'motivation',
	titleKey: 'motivation.title',
	descriptionKey: 'motivation.description',
	blocks: [
		{ text_content: 'motivation.goalsTitle', type: 'h2' },
		{ text_content: 'motivation.goal1', type: 'ul' },
		{ text_content: 'motivation.goal2', type: 'ul' },
		{ text_content: 'motivation.goal3', type: 'ul' },
		{ text_content: 'motivation.goal4', type: 'ul' }
	]
}
