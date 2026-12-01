import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { selectBlocks, useBlockStore } from '@/features/Block/model/block.store'
import { useBlocks } from '@/features/Block/model/useBlocks'
import type {
	BlockEntity,
	StatsBlockEntry,
	StatsSection
} from '@/shared/domain/block'
import type { TaskId } from '@/shared/domain/ids'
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

const isHeadingBlock = (block: BlockEntity): boolean =>
	HEADING_TYPES.has(block.type)

const compareSortOrder = (first: BlockEntity, second: BlockEntity): number => {
	const firstSortOrder = first.sort_order ?? ''
	const secondSortOrder = second.sort_order ?? ''
	if (firstSortOrder < secondSortOrder) return -1
	if (firstSortOrder > secondSortOrder) return 1
	return 0
}

/**
 * Builds a tree of stats sections.
 * Each in_stats heading can nest under a parent in_stats heading
 * (e.g. h1e → h2e → counter chart).
 */
const buildStatsSections = (blocks: BlockEntity[]): StatsSection[] => {
	const blockById = new Map(blocks.map((block) => [block.id, block]))

	const findNearestStatsHeading = (block: BlockEntity): BlockEntity | null => {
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
		.sort((first, second) => compareSortOrder(first.block, second.block))

	// Collect every in_stats heading on the ancestor chain of entries
	const usedHeadingById = new Map<string, BlockEntity>()

	for (const entry of entriesWithSeries) {
		let currentHeading = findNearestStatsHeading(entry.block)
		while (currentHeading != null) {
			usedHeadingById.set(currentHeading.id, currentHeading)
			currentHeading = findNearestStatsHeading(currentHeading)
		}
	}

	const sectionByHeadingId = new Map<string | null, StatsSection>()

	const ensureSection = (heading: BlockEntity | null): StatsSection => {
		const key = heading?.id ?? null
		let section = sectionByHeadingId.get(key)
		if (!section) {
			section = { heading, entries: [], childSections: [] }
			sectionByHeadingId.set(key, section)
		}
		return section
	}

	// Root bucket for entries / sections without an in_stats heading ancestor
	ensureSection(null)

	for (const heading of usedHeadingById.values()) {
		ensureSection(heading)
	}

	for (const entry of entriesWithSeries) {
		const nearestHeading = findNearestStatsHeading(entry.block)
		ensureSection(nearestHeading).entries.push(entry)
	}

	// Nest sections: child heading section goes under its nearest stats-heading ancestor
	for (const heading of usedHeadingById.values()) {
		const parentHeading = findNearestStatsHeading(heading)
		const parentSection = ensureSection(parentHeading)
		const childSection = ensureSection(heading)

		if (!parentSection.childSections.includes(childSection)) {
			parentSection.childSections.push(childSection)
		}
	}

	const sortSectionContents = (section: StatsSection) => {
		section.entries.sort((first, second) =>
			compareSortOrder(first.block, second.block)
		)
		section.childSections.sort((first, second) => {
			if (first.heading == null || second.heading == null) return 0
			return compareSortOrder(first.heading, second.heading)
		})
		for (const childSection of section.childSections) {
			sortSectionContents(childSection)
		}
	}

	const rootSection = ensureSection(null)
	sortSectionContents(rootSection)

	// Top-level result: ungrouped entries as a null-heading section (if any),
	// plus root-level heading sections — preserves previous flat API shape at root
	const topLevelSections: StatsSection[] = []

	if (rootSection.entries.length > 0) {
		topLevelSections.push({
			heading: null,
			entries: rootSection.entries,
			childSections: []
		})
	}

	topLevelSections.push(...rootSection.childSections)

	return topLevelSections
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
