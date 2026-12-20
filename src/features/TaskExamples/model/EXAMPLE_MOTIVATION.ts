import type { BlockSettings, BlockType } from '@/shared/domain/block'

export type MotivationExampleBlock = {
	text_content: string
	type: BlockType
	settings?: BlockSettings
	children?: MotivationExampleBlock[]
}

export type MotivationExample = {
	id: string
	titleKey: string
	descriptionKey: string
	blocks: MotivationExampleBlock[]
}

export const EXAMPLE_MOTIVATION: MotivationExample = {
	id: 'motivation',
	titleKey: 'motivation.title',
	descriptionKey: 'motivation.description',
	blocks: [
		{
			text_content: 'motivation.aboutTitle',
			type: 'e',
			children: [{ text_content: 'motivation.aboutText', type: 'p' }]
		},
		{ text_content: 'motivation.goalsTitle', type: 'h2' },
		{ text_content: 'motivation.goal1', type: 'ul' },
		{ text_content: 'motivation.goal2', type: 'ul' },
		{ text_content: 'motivation.goal3', type: 'ul' },
		{ text_content: 'motivation.goal4', type: 'ul' }
	]
}
