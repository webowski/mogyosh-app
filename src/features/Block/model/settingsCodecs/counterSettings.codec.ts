import type {
	CounterBlockSettings,
	CountUnits,
	ValueUnits
} from '@/shared/domain/block'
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
			units: (units || undefined) as ValueUnits | undefined,
			goal: Number(goal ?? 0),
			count: Number(count ?? 0),
			countUnits: (countUnits || undefined) as CountUnits | undefined,
			countGoal: Number(countGoal ?? 0)
		})
	}
