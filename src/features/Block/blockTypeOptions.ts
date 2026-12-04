import type MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'

import type { BlockType } from '@/shared/domain/block'

export const BLOCK_TYPE_OPTIONS: {
	type: BlockType
	icon: React.ComponentProps<typeof MaterialDesignIcons>['name']
	label: string
}[] = [
	{ type: 'p', icon: 'text', label: 'Paragraph' },
	{ type: 'lnk', icon: 'link-variant', label: 'Link' },
	{
		type: 'h1',
		icon: 'format-header-1',
		label: 'Heading 1'
	},
	{
		type: 'h2',
		icon: 'format-header-2',
		label: 'Heading 2'
	},
	{
		type: 'h3',
		icon: 'format-header-3',
		label: 'Heading 3'
	},
	{
		type: 'h4',
		icon: 'format-header-4',
		label: 'Heading 4'
	},
	{ type: 'ul', icon: 'format-list-bulleted-square', label: 'Bulleted list' },
	{ type: 'ol', icon: 'format-list-numbered', label: 'Numbered list' },
	{ type: 'e', icon: 'arrow-expand-vertical', label: 'Expandable' },
	{
		type: 'h1e',
		icon: 'arrow-expand-vertical',
		label: 'Expandable Heading 1'
	},
	{
		type: 'h2e',
		icon: 'arrow-expand-vertical',
		label: 'Expandable Heading 2'
	},
	{
		type: 'h3e',
		icon: 'arrow-expand-vertical',
		label: 'Expandable Heading 3'
	},
	{
		type: 'h4e',
		icon: 'arrow-expand-vertical',
		label: 'Expandable Heading 4'
	},
	{ type: 't', icon: 'timer', label: 'Timer' },
	{ type: 'sw', icon: 'timer-stop', label: 'Stopwatch' },
	{ type: 'c', icon: 'counter', label: 'Counter' },
	{ type: 'img', icon: 'image-outline', label: 'Image' }
]
