import type { LinkBlockSettings, LinkViewMode } from '@/shared/domain/block'
import type { BlockSettingsCodec } from './types'

const VIEW_MODE_CODE: Record<LinkViewMode, number> = {
	shortcut: 0,
	url: 1
}
const VIEW_MODE_FROM_CODE: Record<number, LinkViewMode> = {
	0: 'shortcut',
	1: 'url'
}

export const linkSettingsCodecV1: BlockSettingsCodec<LinkBlockSettings> = {
	version: 1,
	encode: (settings) => [
		settings.checkable ?? false,
		settings.journaled ?? false,
		settings.in_stats ?? false,
		VIEW_MODE_CODE[settings.linkViewMode ?? 'shortcut']
	],
	decode: ([checkable, journaled, inStats, viewModeCode]) => ({
		checkable: Boolean(checkable),
		journaled: Boolean(journaled),
		in_stats: Boolean(inStats),
		linkViewMode: VIEW_MODE_FROM_CODE[Number(viewModeCode ?? 0)]
	})
}
