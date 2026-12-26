import type { CounterBlockSettings } from '@/shared/domain/block'
import type { BlockSettingsCodec } from './types'

export const counterSettingsCodecV1: BlockSettingsCodec<CounterBlockSettings> =
	{
		version: 1,
		encode: (settings) => [
			settings.value ?? 0,
			settings.units ?? '',
			settings.goal ?? 0,
			settings.count ?? 0,
			settings.countUnits ?? '',
			settings.countGoal ?? 0
		],
		decode: ([value, units, goal, count, countUnits, countGoal]) => ({
			value: Number(value ?? 0),
			units: String(units ?? ''),
			goal: Number(goal ?? 0),
			count: Number(count ?? 0),
			countUnits: String(countUnits ?? ''),
			countGoal: Number(countGoal ?? 0)
		})
	}
