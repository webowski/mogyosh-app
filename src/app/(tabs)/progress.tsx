import { ScrollView, Text, View } from 'react-native'

import { useStatsBlocks } from '@/features/BlockState/model/useStatsBlocks'
import type { BlockType } from '@/shared/domain/block'
import { useTaskStore } from '@/shared/model/task.store'
import { staticStyles } from '@/shared/styles/common'
import { textStyles } from '@/shared/styles/text'
import { Chart } from '@/shared/ui/Chart'
import { StatsCalendar } from '@/shared/ui/StatsCalendar'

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

export default function ProgressScreen() {
	const selectedTaskId = useTaskStore((state) => state.selectedTaskId)
	const { data: statsItems, isLoading } = useStatsBlocks(selectedTaskId)

	if (!selectedTaskId) return null
	if (isLoading) return null

	return (
		<ScrollView
			style={staticStyles.ScrollBox}
			contentContainerStyle={staticStyles.ScrollBox__inner}
			overScrollMode='never'
		>
			{statsItems?.map((item) => {
				if (item.kind === 'text') {
					return (
						<Text
							key={item.block.id}
							style={[
								getSectionTextStyle(item.block.type),
								{ marginBottom: 12 }
							]}
						>
							{item.block.text_content}
						</Text>
					)
				}

				if (item.kind === 'calendar') {
					return (
						<View key={item.block.id} style={{ marginBottom: 16 }}>
							<StatsCalendar
								blockData={item.block}
								completedDays={item.completedDays}
							/>
						</View>
					)
				}

				return (
					<View key={item.block.id} style={{ marginBottom: 12 }}>
						<Chart
							valuesData={item.series}
							countData={item.countSeries}
							blockData={item.block}
						/>
					</View>
				)
			})}
		</ScrollView>
	)
}
