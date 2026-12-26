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
	encode: (settings) => [VIEW_MODE_CODE[settings.linkViewMode ?? 'shortcut']],
	decode: ([viewModeCode]) => ({
		linkViewMode: VIEW_MODE_FROM_CODE[Number(viewModeCode ?? 0)]
	})
}
