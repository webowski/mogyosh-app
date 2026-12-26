import type { StopwatchBlockSettings } from '@/shared/domain/block'
import type { BlockSettingsCodec } from './types'

export const stopwatchSettingsCodecV1: BlockSettingsCodec<StopwatchBlockSettings> =
	{
		version: 1,
		encode: (settings) => [settings.duration ?? 0],
		decode: ([duration]) => ({
			duration: Number(duration ?? 0)
		})
	}
