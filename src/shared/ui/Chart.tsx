import { startOfDay } from 'date-fns'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, Pressable, Text, View } from 'react-native'
import { matchFont, useFont } from 'react-native-skia'
import { useUnistyles } from 'react-native-unistyles'
import { CartesianChart, useChartTransformState } from 'victory-native'

import { BlockEntity } from '@/shared/domain/block'
import { findUnitById } from '../domain/units'

type PointData = {
	date: Date
	value: number
}

type ChartPoint = {
	timestamp: number
	value: number
}

type ChartMode = 'value' | 'count'

type ChartPeriod = '7d' | '30d' | '90d' | '1y' | 'all'

type ChartProps = {
	valuesData: PointData[]
	countData?: PointData[]
	blockData: BlockEntity
}

const AXIS_FONT_SIZE = 11

const PERIOD_OPTIONS: { period: ChartPeriod; labelKey: string }[] = [
	{ period: '7d', labelKey: 'chart.period.7d' },
	{ period: '30d', labelKey: 'chart.period.30d' },
	{ period: '90d', labelKey: 'chart.period.90d' },
	{ period: '1y', labelKey: 'chart.period.1y' },
	{ period: 'all', labelKey: 'chart.period.all' }
]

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
	const [selectedPeriod, setSelectedPeriod] = useState<ChartPeriod>('30d')

	// Pan / pinch only on X so vertical ScrollView keeps working
	const { state: transformState } = useChartTransformState()

	const activeMode: ChartMode = isSwitchable
		? selectedMode
		: hasValueData
			? 'value'
			: 'count'

	const activeData = useMemo(() => {
		return activeMode === 'count' ? (countData ?? []) : valuesData
	}, [activeMode, countData, valuesData])

	// Baseline from the earliest recorded value in the full history
	const startReference = activeData.length > 1 ? activeData[0].value : undefined
	const goalReference =
		activeMode === 'count'
			? blockData.settings.countGoal
			: blockData.settings.goal

	const valueLabel = findUnitById(blockData.settings.units)
		? t(findUnitById(blockData.settings.units)!.labelKey)
		: t('block.Current value')

	const modeOptions = [
		{ mode: 'value' as const, label: valueLabel },
		{ mode: 'count' as const, label: t('units.reps') }
	]

	// All raw points
	const seriesData: ChartPoint[] = useMemo(() => {
		return activeData.map((point) => ({
			timestamp: startOfDay(point.date).getTime(),
			value: point.value
		}))
	}, [activeData])

	const values = seriesData.map((point) => point.value)

	const minValue =
		values.length > 0
			? Math.min(
					...values,
					...(startReference !== undefined ? [startReference] : [])
				)
			: 0
	const maxValue =
		values.length > 0
			? Math.max(
					...values,
					...(goalReference !== undefined ? [goalReference] : [])
				)
			: 1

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

			<View
				style={{
					flexDirection: 'row',
					flexWrap: 'wrap',
					gap: 8,
					marginBottom: 10
				}}
			>
				{PERIOD_OPTIONS.map((option) => {
					const isSelected = selectedPeriod === option.period

					return (
						<Pressable
							key={option.period}
							hitSlop={6}
							onPress={() => setSelectedPeriod(option.period)}
							style={{
								paddingHorizontal: 10,
								paddingVertical: 4,
								borderRadius: 6,
								backgroundColor: isSelected
									? theme.colors.primary
									: theme.colors.borderSubtle
							}}
						>
							<Text
								style={{
									fontSize: 12,
									fontWeight: isSelected ? '600' : '400',
									color: isSelected ? theme.colors.surface : theme.colors.minor
								}}
							>
								{t(option.labelKey)}
							</Text>
						</Pressable>
					)
				})}
			</View>

			<View style={{ height: 240 }}>
				{seriesData.length === 0 ? (
					<View
						style={{
							flex: 1,
							alignItems: 'center',
							justifyContent: 'center'
						}}
					>
						<Text style={{ fontSize: 13, color: theme.colors.mutedText }}>
							—
						</Text>
					</View>
				) : (
					<CartesianChart></CartesianChart>
				)}
			</View>
		</View>
	)
}
