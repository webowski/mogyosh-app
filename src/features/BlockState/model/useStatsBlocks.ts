import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { selectBlocks, useBlockStore } from '@/features/Block/model/block.store'
import { useBlocks } from '@/features/Block/model/useBlocks'
import type { BlockEntity } from '@/shared/domain/block'
import type { TaskId } from '@/shared/domain/ids'
import { getBlockStatSeries } from './blockStatSeries'

export type StatsBlockEntry = {
	block: BlockEntity
	series: { date: Date; value: number }[]
}

export type StatsSection = {
	/** Heading with in_stats; null for ungrouped top-level entries */
	heading: BlockEntity | null
	entries: StatsBlockEntry[]
}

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

const isHeadingBlock = (block: BlockEntity): boolean =>
	HEADING_TYPES.has(block.type)

/**
 * Groups in_stats blocks under the nearest ancestor heading that also has in_stats.
 * Headings themselves do not produce series — they only act as section titles.
 */
const buildStatsSections = (blocks: BlockEntity[]): StatsSection[] => {
	const blockById = new Map(blocks.map((block) => [block.id, block]))

	const findStatsHeadingAncestor = (block: BlockEntity): BlockEntity | null => {
		let currentParentId = block.parent_id ?? null

		while (currentParentId != null) {
			const parentBlock = blockById.get(currentParentId)
			if (!parentBlock) break

			if (
				isHeadingBlock(parentBlock) &&
				parentBlock.settings?.in_stats === true
			) {
				return parentBlock
			}

			currentParentId = parentBlock.parent_id ?? null
		}

		return null
	}

	const entriesWithSeries: StatsBlockEntry[] = blocks
		.filter((block) => block.settings?.in_stats === true)
		.filter((block) => !isHeadingBlock(block))
		.map((block) => ({
			block,
			series: getBlockStatSeries(block)
		}))
		.filter((entry) => entry.series.length > 0)

	const sectionByHeadingId = new Map<string | null, StatsSection>()

	const ensureSection = (heading: BlockEntity | null): StatsSection => {
		const key = heading?.id ?? null
		let section = sectionByHeadingId.get(key)
		if (!section) {
			section = { heading, entries: [] }
			sectionByHeadingId.set(key, section)
		}
		return section
	}

	for (const entry of entriesWithSeries) {
		const heading = findStatsHeadingAncestor(entry.block)
		ensureSection(heading).entries.push(entry)
	}

	// Preserve relative order of first appearance of headings / top-level entries
	const orderedSections: StatsSection[] = []
	const seenHeadingIds = new Set<string | null>()

	for (const entry of entriesWithSeries) {
		const heading = findStatsHeadingAncestor(entry.block)
		const key = heading?.id ?? null
		if (seenHeadingIds.has(key)) continue
		seenHeadingIds.add(key)
		const section = sectionByHeadingId.get(key)
		if (section) orderedSections.push(section)
	}

	return orderedSections
}

export const useStatsBlocks = (taskId: TaskId | null) => {
	// Shares ['blocks', taskId] cache with the editor; hydrates the store
	const { isLoading } = useBlocks(taskId)

	const blocks = useBlockStore(useShallow(selectBlocks(taskId)))

	const data = useMemo(() => buildStatsSections(blocks), [blocks])

	return {
		data,
		// Keep showing previous store data while a background refetch runs
		isLoading: isLoading && blocks.length === 0
	}
}
