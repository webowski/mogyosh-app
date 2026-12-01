import { ScrollView, Text, View } from 'react-native'

import { useStatsBlocks } from '@/features/BlockState/model/useStatsBlocks'
import { BlockType } from '@/shared/domain/block'
import { useTaskStore } from '@/shared/model/task.store'
import { staticStyles } from '@/shared/styles/common'
import { textStyles } from '@/shared/styles/text'
import { Chart } from '@/shared/ui/Chart'

const getHeadingTextStyle = (blockType: BlockType) => {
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
		default:
			return textStyles.heading2
	}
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
			{statsSections?.map((section) => {
				const sectionKey = section.heading?.id ?? 'ungrouped'

				return (
					<View key={sectionKey} style={{ marginBottom: 32 }}>
						{section.heading != null && (
							<Text
								style={[
									getHeadingTextStyle(section.heading.type),
									{ marginBottom: 12 }
								]}
							>
								{section.heading.text_content}
							</Text>
						)}

						{section.entries.map(({ block, series }) => (
							<View key={block.id} style={{ marginBottom: 24 }}>
								<Chart valuesData={series} blockData={block} />
							</View>
						))}
					</View>
				)
			})}
		</ScrollView>
	)
}
