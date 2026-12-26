import type { BlockEntity } from '@/shared/domain/block'
import { getStatValueFromDayState, type StatField } from './blockStatValue'
import { parseByteaHex } from './dayLayout'

export const getBlockStatSeries = (
	block: Pick<BlockEntity, 'type' | 'states' | 'in_stats' | 'settings'>,
	field: StatField = 'value'
): { date: Date; value: number }[] => {
	if (!block.in_stats) return []

	const series: { date: Date; value: number }[] = []

	for (const monthState of block.states ?? []) {
		if (monthState.month === null) continue
		const monthBytes = parseByteaHex(monthState.state)
		const [year, month] = monthState.month.split('-').map(Number)

		for (let dayOfMonth = 1; dayOfMonth <= 31; dayOfMonth++) {
			const value = getStatValueFromDayState(
				block.type,
				monthBytes,
				dayOfMonth,
				field
			)
			if (value !== null) {
				series.push({
					date: new Date(Date.UTC(year, month - 1, dayOfMonth)),
					value
				})
			}
		}
	}

	return series.sort(
		(first, second) => first.date.getTime() - second.date.getTime()
	)
}
