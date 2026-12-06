import type { BlockType } from '@/shared/domain/block'
import { getBlockDayState } from '../repository/blockState.api'

/**
 * Reads the numeric "value" for a given day from the block's own decoded
 * state (whatever codec matches block.type) — used only for in_stats charts.
 */
export type StatField = 'value' | 'count'

export const getStatValueFromDayState = (
	blockType: BlockType,
	monthBytes: Uint8Array,
	dayOfMonth: number,
	field: StatField = 'value'
): number | null => {
	const decoded = getBlockDayState<Record<string, unknown>>(
		blockType,
		monthBytes,
		dayOfMonth
	)
	if (decoded == null) return null

	const value = getStatFieldValue(blockType, decoded, field)
	return typeof value === 'number' ? value : null
}

const getStatFieldValue = (
	blockType: BlockType,
	decoded: Record<string, unknown>,
	field: StatField
): unknown => {
	switch (blockType) {
		case 'c':
			return field === 'count' ? decoded.count : decoded.value
		case 'sw':
			return decoded.durationMs
		case 't':
			return decoded.durationSeconds
		default:
			return decoded.value
	}
}
