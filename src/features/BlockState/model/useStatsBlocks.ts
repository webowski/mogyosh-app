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

/** Blocks that only label a section on Progress (no chart) */
const isStatsSectionBlock = (block: BlockEntity): boolean => {
	if (block.settings?.in_stats !== true) return false
	return isHeadingBlock(block) || block.type === 'p'
}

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

	const findNearestStatsSectionAncestor = (
		block: BlockEntity
	): BlockEntity | null => {
		let currentParentId = block.parent_id ?? null

		while (currentParentId != null) {
			const parentBlock = blockById.get(currentParentId)
			if (!parentBlock) break

			if (isStatsSectionBlock(parentBlock)) {
				return parentBlock
			}

			currentParentId = parentBlock.parent_id ?? null
		}

		return null
	}

	const entriesWithSeries: StatsBlockEntry[] = blocks
		.filter((block) => block.settings?.in_stats === true)
		.filter((block) => !isStatsSectionBlock(block))
		.map((block) => ({
			block,
			series: getBlockStatSeries(block)
		}))
		.filter((entry) => entry.series.length > 0)
		.sort((first, second) => compareSortOrder(first.block, second.block))

	const usedSectionBlockById = new Map<string, BlockEntity>()

	for (const entry of entriesWithSeries) {
		let currentSectionBlock = findNearestStatsSectionAncestor(entry.block)
		while (currentSectionBlock != null) {
			usedSectionBlockById.set(currentSectionBlock.id, currentSectionBlock)
			currentSectionBlock = findNearestStatsSectionAncestor(currentSectionBlock)
		}
	}

	// Standalone in_stats paragraphs/headings with no chart descendants
	// still appear as text-only sections
	for (const block of blocks) {
		if (!isStatsSectionBlock(block)) continue
		if (usedSectionBlockById.has(block.id)) continue
		usedSectionBlockById.set(block.id, block)

		let currentSectionBlock = findNearestStatsSectionAncestor(block)
		while (currentSectionBlock != null) {
			usedSectionBlockById.set(currentSectionBlock.id, currentSectionBlock)
			currentSectionBlock = findNearestStatsSectionAncestor(currentSectionBlock)
		}
	}

	const sectionByBlockId = new Map<string | null, StatsSection>()

	const ensureSection = (sectionBlock: BlockEntity | null): StatsSection => {
		const key = sectionBlock?.id ?? null
		let section = sectionByBlockId.get(key)
		if (!section) {
			section = { sectionBlock, entries: [], childSections: [] }
			sectionByBlockId.set(key, section)
		}
		return section
	}

	ensureSection(null)

	for (const sectionBlock of usedSectionBlockById.values()) {
		ensureSection(sectionBlock)
	}

	for (const entry of entriesWithSeries) {
		const nearestSectionBlock = findNearestStatsSectionAncestor(entry.block)
		ensureSection(nearestSectionBlock).entries.push(entry)
	}

	for (const sectionBlock of usedSectionBlockById.values()) {
		const parentSectionBlock = findNearestStatsSectionAncestor(sectionBlock)
		const parentSection = ensureSection(parentSectionBlock)
		const childSection = ensureSection(sectionBlock)

		if (!parentSection.childSections.includes(childSection)) {
			parentSection.childSections.push(childSection)
		}
	}

	const sortSectionContents = (section: StatsSection) => {
		section.entries.sort((first, second) =>
			compareSortOrder(first.block, second.block)
		)
		section.childSections.sort((first, second) => {
			if (first.sectionBlock == null || second.sectionBlock == null) return 0
			return compareSortOrder(first.sectionBlock, second.sectionBlock)
		})
		for (const childSection of section.childSections) {
			sortSectionContents(childSection)
		}
	}

	const rootSection = ensureSection(null)
	sortSectionContents(rootSection)

	const topLevelSections: StatsSection[] = []

	if (rootSection.entries.length > 0) {
		topLevelSections.push({
			sectionBlock: null,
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
