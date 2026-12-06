import { pack, unpack } from 'msgpackr'
import type { BlockStateCodec } from './types'

export type CounterState = {
	value?: number
	count?: number
	completed?: boolean
}

export const counterCodecV1: BlockStateCodec<CounterState> = {
	version: 1,
	encode: (state) =>
		pack([state.value ?? null, state.count ?? null, state.completed ?? false]),
	decode: (bytes) => {
		const [value, count, completed] = unpack(bytes) as [
			number | null,
			number | null,
			boolean
		]
		return {
			value: value ?? undefined,
			count: count ?? undefined,
			completed
		}
	}
}
