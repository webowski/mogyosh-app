import type { BlockEntity } from '@/shared/domain/block'
import { getBlockDayState } from '../repository/blockState.api'
import { parseByteaHex } from './dayLayout'

type TextDayState = { completed: boolean }

/**
 * Extracts per-day completed flags for checkable + journaled blocks
 * (text codec: { completed: boolean }).
 */
export const getBlockCompletedSeries = (
	block: Pick<
		BlockEntity,
		'type' | 'states' | 'checkable' | 'journaled' | 'in_stats' | 'settings'
	>
): { date: Date; completed: boolean }[] => {
	if (!block.in_stats) return []
	if (!block.checkable || !block.journaled) return []

	const completedDays: { date: Date; completed: boolean }[] = []

	for (const monthState of block.states ?? []) {
		if (monthState.month === null) continue

		const monthBytes = parseByteaHex(monthState.state)
		const [year, month] = monthState.month.split('-').map(Number)

		for (let dayOfMonth = 1; dayOfMonth <= 31; dayOfMonth++) {
			const decoded = getBlockDayState<TextDayState>(
				block.type,
				monthBytes,
				dayOfMonth
			)
			if (decoded == null) continue
			if (typeof decoded.completed !== 'boolean') continue

			completedDays.push({
				date: new Date(Date.UTC(year, month - 1, dayOfMonth)),
				completed: decoded.completed
			})
		}
	}

	return completedDays.sort(
		(first, second) => first.date.getTime() - second.date.getTime()
	)
}
