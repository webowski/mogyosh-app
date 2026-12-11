import {
	eachDayOfInterval,
	format,
	startOfDay,
	subDays,
	subYears
} from 'date-fns'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, Pressable, Text, View } from 'react-native'
import {
	Circle,
	Group,
	LinearGradient,
	matchFont,
	Line as SkiaLine,
	Text as SkiaText,
	useFont,
	vec
} from 'react-native-skia'
import { useUnistyles } from 'react-native-unistyles'
import {
	Area,
	CartesianChart,
	Scatter,
	useChartTransformState,
	Line as VictoryLine
} from 'victory-native'

import { BlockEntity } from '@/shared/domain/block'
import { getDateFnsLocale } from '@/shared/i18n/dateFnsLocale'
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
const DAY_MS = 1000 * 60 * 60 * 24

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

function buildDailyTimestamps(
	rangeStartTimestamp: number,
	rangeEndTimestamp: number
): number[] {
	const startDate = startOfDay(new Date(rangeStartTimestamp))
	const endDate = startOfDay(new Date(rangeEndTimestamp))

	if (endDate.getTime() < startDate.getTime()) return []

	return eachDayOfInterval({ start: startDate, end: endDate }).map((date) =>
		startOfDay(date).getTime()
	)
}

function getPeriodStartTimestamp(
	period: ChartPeriod,
	endTimestamp: number
): number | null {
	const endDate = new Date(endTimestamp)

	switch (period) {
		case '7d':
			return startOfDay(subDays(endDate, 7)).getTime()
		case '30d':
			return startOfDay(subDays(endDate, 30)).getTime()
		case '90d':
			return startOfDay(subDays(endDate, 90)).getTime()
		case '1y':
			return startOfDay(subYears(endDate, 1)).getTime()
		case 'all':
			return null
	}
}

function formatAxisDateLabel(timestamp: number, dayCount: number): string {
	const date = new Date(timestamp)
	const locale = getDateFnsLocale()

	// Keep labels short so a dense daily grid stays readable
	if (dayCount > 60) {
		return format(date, 'd', { locale })
	}

	if (dayCount > 14) {
		return format(date, 'd.M', { locale })
	}

	return format(date, 'd.M', { locale })
}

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

	// All raw points, proportional in time — no aggregation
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

	const { xDomain, dailyTickValues, viewport } = useMemo(() => {
		if (seriesData.length === 0) {
			return {
				xDomain: undefined as [number, number] | undefined,
				dailyTickValues: null as number[] | null,
				viewport: undefined as { x: [number, number] } | undefined
			}
		}

		const firstDataTimestamp = seriesData[0].timestamp
		const lastDataTimestamp = seriesData[seriesData.length - 1].timestamp
		const rangeEndTimestamp = lastDataTimestamp

		const periodStartTimestamp = getPeriodStartTimestamp(
			selectedPeriod,
			rangeEndTimestamp
		)

		const rangeStartTimestamp =
			periodStartTimestamp === null
				? firstDataTimestamp
				: Math.min(periodStartTimestamp, firstDataTimestamp)

		const xDomain: [number, number] = [rangeStartTimestamp, rangeEndTimestamp]

		// Daily grid only for 7d; other periods let victory-native pick ticks
		const dailyTickValues =
			selectedPeriod === '7d'
				? buildDailyTimestamps(rangeStartTimestamp, rangeEndTimestamp)
				: null

		const viewport =
			periodStartTimestamp !== null && firstDataTimestamp < periodStartTimestamp
				? { x: [periodStartTimestamp, rangeEndTimestamp] as [number, number] }
				: undefined

		return { xDomain, dailyTickValues, viewport }
	}, [seriesData, selectedPeriod])

	const dayCount = dailyTickValues.length

	const xTickCount = Math.min(6, Math.max(2, seriesData.length))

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
					<CartesianChart
						data={seriesData}
						xKey='timestamp'
						yKeys={['value']}
						domain={{
							x: xDomain,
							y: [minValue, maxValue]
						}}
						viewport={viewport}
						domainPadding={{ left: 12, right: 12, top: 28, bottom: 4 }}
						padding={{ top: 12, bottom: 4, left: 4, right: 4 }}
						transformState={transformState}
						transformConfig={{
							pan: {
								activateAfterLongPress: 120,
								dimensions: 'x'
							},
							pinch: {
								dimensions: 'x'
							}
						}}
						xAxis={{
							font,
							...(dailyTickValues
								? {
										tickValues: dailyTickValues,
										tickCount: dailyTickValues.length
									}
								: {
										// victory-native default spacing for 30d / 90d / 1y / all
										tickCount: 6
									}),
							lineColor: theme.colors.borderSubtle,
							labelColor: theme.colors.mutedText,
							formatXLabel: (timestamp) => {
								const date = new Date(Number(timestamp))
								const locale = getDateFnsLocale()

								if (selectedPeriod === '1y' || selectedPeriod === 'all') {
									return format(date, 'LLL yy', { locale })
								}

								if (selectedPeriod === '90d') {
									return format(date, 'd LLL', { locale })
								}

								return format(date, 'd.M', { locale })
							}
						}}
						yAxis={[
							{
								font,
								tickCount: 5,
								lineColor: theme.colors.borderSubtle,
								labelColor: theme.colors.mutedText,
								formatYLabel: (value) => `${Math.round(Number(value))}`
							}
						]}
					>
						{({ points, chartBounds, yScale }) => {
							const startValue =
								startReference !== undefined
									? yScale(startReference)
									: undefined
							const goalValue =
								goalReference !== undefined ? yScale(goalReference) : undefined

							return (
								<>
									{startValue !== undefined && (
										<SkiaLine
											p1={{ x: chartBounds.left, y: startValue }}
											p2={{ x: chartBounds.right, y: startValue }}
											color={theme.colors.danger}
											strokeWidth={1.5}
										/>
									)}

									{goalValue !== undefined && (
										<SkiaLine
											p1={{ x: chartBounds.left, y: goalValue }}
											p2={{ x: chartBounds.right, y: goalValue }}
											color={theme.colors.success}
											strokeWidth={1.5}
										/>
									)}

									<Area
										points={points.value}
										y0={chartBounds.bottom}
										curveType='monotoneX'
										opacity={0.18}
									>
										<LinearGradient
											start={vec(0, chartBounds.top)}
											end={vec(0, chartBounds.bottom)}
											colors={[theme.colors.primary, 'transparent']}
										/>
									</Area>

									<VictoryLine
										points={points.value}
										color={theme.colors.primary}
										strokeWidth={2.5}
										curveType='monotoneX'
									/>

									<Scatter
										points={points.value}
										color={theme.colors.primary}
										radius={4}
									/>

									{/* Permanent value labels */}
									{points.value.map((point, index) => {
										if (point.y == null || point.x == null) return null

										const pointValueLabel = `${point.yValue}`
										const labelWidth = font
											? font.getTextWidth(pointValueLabel)
											: 0

										return (
											<Group key={`${point.xValue}-${index}`}>
												<Circle
													cx={point.x}
													cy={point.y}
													r={3.5}
													color={theme.colors.surface}
												/>
												<Circle
													cx={point.x}
													cy={point.y}
													r={3.5}
													color={theme.colors.primary}
													style='stroke'
													strokeWidth={2.5}
												/>
												{font && (
													<SkiaText
														x={point.x - labelWidth / 2}
														y={point.y - 12}
														text={pointValueLabel}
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
				)}
			</View>
		</View>
	)
}
