import {
	Circle,
	Group,
	matchFont,
	Line as SkiaLine,
	Text as SkiaText,
	useFont
} from '@shopify/react-native-skia'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, Pressable, Text, View } from 'react-native'
import { useUnistyles } from 'react-native-unistyles'
import { CartesianChart, Line as VictoryLine } from 'victory-native'

import { BlockEntity } from '@/shared/domain/block'
import { formatDayChartLabel } from '@/shared/lib/time'
import { findUnitById } from '../domain/units'

type PointData = {
	date: Date
	value: number
}

type ChartPoint = { label: string; value: number }

type ChartMode = 'value' | 'count'

type ChartProps = {
	valuesData: PointData[]
	countData?: PointData[]
	blockData: BlockEntity
}

const AXIS_FONT_SIZE = 11
const POINT_LABEL_FONT_SIZE = 11

// Native fonts are resolved synchronously via matchFont, web fonts require useFont
const nativeFont =
	Platform.OS !== 'web'
		? matchFont({
				fontFamily: Platform.select({
					ios: 'Helvetica Neue',
					android: 'sans-serif'
				})!,
				fontSize: AXIS_FONT_SIZE,
				fontWeight: 'normal'
			})
		: null

const webFontSource =
	Platform.OS === 'web'
		? 'https://fonts.gstatic.com/s/roboto/v32/KFOmCnqEu92Fr1Me5Q.ttf'
		: null

export function Chart({ valuesData, countData, blockData }: ChartProps) {
	const { theme } = useUnistyles()
	const { t } = useTranslation()
	const webFont = useFont(webFontSource, AXIS_FONT_SIZE)
	const font = Platform.OS === 'web' ? webFont : nativeFont

	const hasValueData = valuesData.length > 0
	const hasCountData = (countData?.length ?? 0) > 0
	const isSwitchable = blockData.type === 'c' && hasValueData && hasCountData

	const [selectedMode, setSelectedMode] = useState<ChartMode>('value')
	const activeMode: ChartMode = isSwitchable
		? selectedMode
		: hasValueData
			? 'value'
			: 'count'

	const activeData = activeMode === 'count' ? (countData ?? []) : valuesData
	// Series is sorted by date, so the first point is the earliest recorded value
	const startReference = activeData.length > 1 ? activeData[0].value : undefined
	const goalReference =
		activeMode === 'count'
			? blockData.settings.countGoal
			: blockData.settings.goal

	const valueLabel = findUnitById(blockData.settings.units)
		? t(findUnitById(blockData.settings.units)!.labelKey)
		: t('block.Current value')

	const modeOptions = [
		{ mode: 'value', label: valueLabel },
		{ mode: 'count', label: t('units.reps') }
	] as const

	const seriesData: ChartPoint[] = activeData.map((point) => ({
		label: formatDayChartLabel(point.date),
		value: point.value
	}))

	const values = seriesData.map((point) => point.value)

	const minValue = Math.min(
		...values,
		...(startReference !== undefined ? [startReference] : [])
	)
	const maxValue = Math.max(
		...values,
		...(goalReference !== undefined ? [goalReference] : [])
	)

	return (
		<View
			style={{
				backgroundColor: theme.colors.surface,
				borderRadius: 8,
				paddingTop: 12,
				paddingHorizontal: 12,
				paddingBottom: 8
			}}
		>
			<View
				style={{
					flexDirection: 'row',
					alignItems: 'center',
					justifyContent: 'space-between',
					gap: 12,
					marginBottom: 8
				}}
			>
				<Text
					style={{
						flex: 1,
						fontSize: 16,
						fontWeight: '600',
						color: theme.colors.major
					}}
					numberOfLines={2}
				>
					{blockData.text_content}
				</Text>
				{isSwitchable && (
					<View style={{ flexDirection: 'row', gap: 12 }}>
						{modeOptions.map((option) => (
							<Pressable
								key={option.mode}
								hitSlop={8}
								onPress={() => setSelectedMode(option.mode)}
							>
								<Text
									style={{
										fontSize: 14,
										color:
											activeMode === option.mode
												? theme.colors.primary
												: theme.colors.minor,
										fontWeight: activeMode === option.mode ? '600' : '400'
									}}
								>
									{option.label}
								</Text>
							</Pressable>
						))}
					</View>
				)}
			</View>

			<View style={{ height: 220 }}>
				<CartesianChart
					data={seriesData}
					xKey='label'
					yKeys={['value']}
					domain={{ y: [minValue, maxValue] }}
					domainPadding={{ left: 10, right: 10, top: 10 }}
					padding={{ top: 28, bottom: 8, left: 8, right: 8 }}
					axisOptions={{
						font,
						tickCount: { x: values.length, y: 5 },
						lineColor: theme.colors.borderSubtle,
						labelColor: theme.colors.mutedText,
						formatXLabel: (value) => `${value}`,
						formatYLabel: (value) => `${Math.round(value)}`
					}}
				>
					{({ points, chartBounds, yScale }) => {
						// const startValue = yScale(blockData.settings.start)
						// const goalValue = yScale(blockData.settings.goal)
						const startValue = yScale(startReference)
						const goalValue = yScale(goalReference)

						return (
							<>
								{startValue && (
									<SkiaLine
										p1={{ x: chartBounds.left, y: startValue }}
										p2={{ x: chartBounds.right, y: startValue }}
										color={theme.colors.danger}
										strokeWidth={1.5}
									/>
								)}

								{goalValue && (
									<SkiaLine
										p1={{ x: chartBounds.left, y: goalValue }}
										p2={{ x: chartBounds.right, y: goalValue }}
										color={theme.colors.success}
										strokeWidth={1.5}
									/>
								)}

								<VictoryLine
									points={points.value}
									color={theme.colors.primary}
									strokeWidth={2.5}
								/>

								{points.value.map((point, index) => {
									if (point.y == null) return null

									const valueLabel = `${point.yValue}`
									const labelWidth = font ? font.getTextWidth(valueLabel) : 0

									return (
										<Group key={`${point.xValue}-${index}`}>
											<Circle cx={point.x} cy={point.y} r={3} color='white' />
											<Circle
												cx={point.x}
												cy={point.y}
												r={3}
												color={theme.colors.primary}
												style='stroke'
												strokeWidth={2.5}
											/>
											{font && (
												<SkiaText
													x={point.x - labelWidth / 2}
													y={point.y - 10}
													text={valueLabel}
													font={font}
													color={theme.colors.major}
												/>
											)}
										</Group>
									)
								})}
							</>
						)
					}}
				</CartesianChart>
			</View>
		</View>
	)
}
