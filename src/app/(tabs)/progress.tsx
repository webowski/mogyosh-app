import { ScrollView, Text, View } from 'react-native'

import { useStatsBlocks } from '@/features/BlockState/model/useStatsBlocks'
import { BlockType, StatsSection } from '@/shared/domain/block'
import { useTaskStore } from '@/shared/model/task.store'
import { staticStyles } from '@/shared/styles/common'
import { textStyles } from '@/shared/styles/text'
import { Chart } from '@/shared/ui/Chart'

const getSectionTextStyle = (blockType: BlockType) => {
	switch (blockType) {
		case 'h1':
		case 'h1e':
			return textStyles.heading1
		case 'h2':
		case 'h2e':
			return textStyles.heading2
		case 'h3':
		case 'h3e':
			return textStyles.heading3
		case 'h4':
		case 'h4e':
			return textStyles.heading4
		case 'p':
			return textStyles.p
		default:
			return textStyles.heading2
	}
}

type StatsSectionViewProps = {
	section: StatsSection
	depth: number
}

function StatsSectionView({ section, depth }: StatsSectionViewProps) {
	const sectionKey = section.sectionBlock?.id ?? `ungrouped-${depth}`

	return (
		<View key={sectionKey} style={{ marginBottom: depth === 0 ? 24 : 16 }}>
			{section.sectionBlock != null && (
				<Text
					style={[
						getSectionTextStyle(section.sectionBlock.type),
						{ marginBottom: 12 }
					]}
				>
					{section.sectionBlock.text_content}
				</Text>
			)}

			{section.entries.map(({ block, series }) => (
				<View key={block.id} style={{ marginBottom: 12 }}>
					<Chart valuesData={series} blockData={block} />
				</View>
			))}

			{section.childSections.map((childSection) => (
				<StatsSectionView
					key={childSection.sectionBlock?.id ?? `child-${depth}`}
					section={childSection}
					depth={depth + 1}
				/>
			))}
		</View>
	)
}

export default function ProgressScreen() {
	const selectedTaskId = useTaskStore((state) => state.selectedTaskId)
	const { data: statsSections, isLoading } = useStatsBlocks(selectedTaskId)

	if (!selectedTaskId) return null
	if (isLoading) return null

	return (
		<ScrollView
			style={staticStyles.ScrollBox}
			contentContainerStyle={staticStyles.ScrollBox__inner}
			overScrollMode='never'
		>
			{statsSections?.map((section) => (
				<StatsSectionView
					key={section.sectionBlock?.id ?? 'ungrouped'}
					section={section}
					depth={0}
				/>
			))}
		</ScrollView>
	)
}
