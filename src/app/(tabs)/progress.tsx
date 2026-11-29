import { ScrollView, Text, View } from 'react-native'

import { useStatsBlocks } from '@/features/BlockState/model/useStatsBlocks'
import { useTaskStore } from '@/shared/model/task.store'
import { staticStyles } from '@/shared/styles/common'
import { textStyles } from '@/shared/styles/text'
import { Chart } from '@/shared/ui/Chart'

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
							<Text style={[textStyles.heading2, { marginBottom: 12 }]}>
								{section.heading.text_content}
							</Text>
						)}

						{section.entries.map(({ block, series }) => (
							<View key={block.id} style={{ marginBottom: 24 }}>
								{/* Subtitle only when under a heading section; otherwise keep block title as main heading */}
								{section.heading != null ? (
									<Text style={[textStyles.heading3, { marginBottom: 8 }]}>
										{block.text_content}
									</Text>
								) : (
									<Text style={[textStyles.heading2, { marginBottom: 8 }]}>
										{block.text_content}
									</Text>
								)}
								<Chart valuesData={series} blockData={block} />
							</View>
						))}
					</View>
				)
			})}
		</ScrollView>
	)
}
