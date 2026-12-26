import type { BlockSettings } from '@/shared/domain/block'
import type { BlockSettingsCodec } from './types'

export const defaultSettingsCodecV1: BlockSettingsCodec<BlockSettings> = {
	version: 1,
	encode: () => [],
	decode: () => ({})
}
