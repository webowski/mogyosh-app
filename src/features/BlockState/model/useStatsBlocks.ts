import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { selectBlocks, useBlockStore } from '@/features/Block/model/block.store'
import { useBlocks } from '@/features/Block/model/useBlocks'
import type { BlockEntity, StatsItem } from '@/shared/domain/block'
import type { TaskId } from '@/shared/domain/ids'
import { getBlockCompletedSeries } from './blockCompletedSeries'
import { getBlockStatSeries } from './blockStatSeries'

const HEADING_TYPES = new Set([
	'h1',
	'h2',
	'h3',
	'h4',
	'h1e',
	'h2e',
	'h3e',
	'h4e'
])

const CHART_BLOCK_TYPES = new Set(['c', 't', 'sw'])

const isHeadingBlock = (block: BlockEntity): boolean =>
	HEADING_TYPES.has(block.type)

/** Text-only Progress rows: headings and paragraphs with in_stats, without checkable calendar */
const isStatsTextBlock = (block: BlockEntity): boolean => {
	if (block.settings?.in_stats !== true) return false
	if (
		block.settings?.checkable === true &&
		block.settings?.journaled === true
	) {
		return false
	}
	return isHeadingBlock(block) || block.type === 'p'
}

/** Checkable + journaled + in_stats, any type except counter/timer/stopwatch */
const isStatsCalendarBlock = (block: BlockEntity): boolean => {
	if (block.settings?.in_stats !== true) return false
	if (block.settings?.checkable !== true) return false
	if (block.settings?.journaled !== true) return false
	if (CHART_BLOCK_TYPES.has(block.type)) return false
	return true
}

const compareSortOrder = (first: BlockEntity, second: BlockEntity): number => {
	const firstSortOrder = first.sort_order ?? ''
	const secondSortOrder = second.sort_order ?? ''
	if (firstSortOrder < secondSortOrder) return -1
	if (firstSortOrder > secondSortOrder) return 1
	return 0
}

/**
 * Depth-first order matching the task editor tree
 * (siblings ordered by sort_order).
 */
const getBlocksInDocumentOrder = (blocks: BlockEntity[]): BlockEntity[] => {
	const getChildren = (parentId: string | null): BlockEntity[] =>
		blocks
			.filter((block) => (block.parent_id ?? null) === parentId)
			.sort(compareSortOrder)

	const walk = (parentId: string | null): BlockEntity[] => {
		const orderedBlocks: BlockEntity[] = []
		for (const block of getChildren(parentId)) {
			orderedBlocks.push(block)
			orderedBlocks.push(...walk(block.id))
		}
		return orderedBlocks
	}

	return walk(null)
}

/**
 * Flat Progress list in document order:
 * in_stats heading/paragraph → text row
 * in_stats checkable+journaled (not c/t/sw) → calendar row
 * in_stats counter/timer/stopwatch with series → chart row
 */
const buildStatsItems = (blocks: BlockEntity[]): StatsItem[] => {
	const orderedBlocks = getBlocksInDocumentOrder(blocks)
	const statsItems: StatsItem[] = []

	for (const block of orderedBlocks) {
		if (block.settings?.in_stats !== true) continue

		if (isStatsTextBlock(block)) {
			statsItems.push({ kind: 'text', block })
			continue
		}

		if (isStatsCalendarBlock(block)) {
			const completedDays = getBlockCompletedSeries(block)
			statsItems.push({ kind: 'calendar', block, completedDays })
			continue
		}

		const series = getBlockStatSeries(block)
		const countSeries =
			block.type === 'c' ? getBlockStatSeries(block, 'count') : []
		if (series.length > 0 || countSeries.length > 0) {
			statsItems.push({ kind: 'chart', block, series, countSeries })
		}
	}

	return statsItems
}

export const useStatsBlocks = (taskId: TaskId | null) => {
	const { isLoading } = useBlocks(taskId)

	const blocks = useBlockStore(useShallow(selectBlocks(taskId)))

	const data = useMemo(() => buildStatsItems(blocks), [blocks])

	return {
		data,
		isLoading: isLoading && blocks.length === 0
	}
}
