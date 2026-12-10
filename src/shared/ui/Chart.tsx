import {
	Circle,
	Group,
	matchFont,
	Line as SkiaLine,
	Text as SkiaText,
	useFont
} from '@shopify/react-native-skia'
import {
	format,
	startOfDay,
	startOfMonth,
	startOfWeek,
	subDays,
	subYears
} from 'date-fns'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, Pressable, Text, View } from 'react-native'
import { useUnistyles } from 'react-native-unistyles'
import { CartesianChart, Line as VictoryLine } from 'victory-native'

import { BlockEntity } from '@/shared/domain/block'
import { getDateFnsLocale } from '@/shared/i18n/dateFnsLocale'
import { formatDayChartLabel } from '@/shared/lib/time'
import { findUnitById } from '../domain/units'

type PointData = {
	date: Date
	value: number
}

type ChartPoint = { label: string; value: number }

type ChartMode = 'value' | 'count'

type ChartPeriod = '7d' | '30d' | '90d' | '1y' | 'all'

type ChartProps = {
	valuesData: PointData[]
	countData?: PointData[]
	blockData: BlockEntity
}

const AXIS_FONT_SIZE = 11
const POINT_LABEL_FONT_SIZE = 11

// Max points to keep value labels readable on mobile
const MAX_LABELED_POINTS = 14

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

function getPeriodStartDate(period: ChartPeriod, now: Date): Date | null {
	switch (period) {
		case '7d':
			return subDays(now, 7)
		case '30d':
			return subDays(now, 30)
		case '90d':
			return subDays(now, 90)
		case '1y':
			return subYears(now, 1)
		case 'all':
			return null
	}
}

function filterPointsByPeriod(
	points: PointData[],
	period: ChartPeriod
): PointData[] {
	const periodStartDate = getPeriodStartDate(period, new Date())
	if (periodStartDate === null) return points

	// Compare by calendar day to avoid UTC vs local off-by-one
	const rangeStart = startOfDay(periodStartDate).getTime()

	return points.filter(
		(point) => startOfDay(point.date).getTime() >= rangeStart
	)
}

/**
 * Aggregate only when there are too many points for readable labels.
 * Granularity is chosen from data density, not forced by the selected period.
 */
function aggregatePoints(points: PointData[]): PointData[] {
	if (points.length === 0) return []
	if (points.length <= MAX_LABELED_POINTS) return points

	const firstDate = points[0].date
	const lastDate = points[points.length - 1].date
	const spanInDays =
		(startOfDay(lastDate).getTime() - startOfDay(firstDate).getTime()) /
		(1000 * 60 * 60 * 24)

	// Prefer coarser buckets as the visible span grows
	const useMonthlyBuckets = spanInDays > 120
	const useWeeklyBuckets = !useMonthlyBuckets && spanInDays > 40

	if (!useWeeklyBuckets && !useMonthlyBuckets) {
		return sampleEvenly(points, MAX_LABELED_POINTS)
	}

	const bucketMap = new Map<string, PointData>()

	for (const point of points) {
		const bucketDate = useMonthlyBuckets
			? startOfMonth(point.date)
			: startOfWeek(point.date, { weekStartsOn: 1 })

		const bucketKey = bucketDate.toISOString()
		// Keep the last value inside the bucket (points are pre-sorted)
		bucketMap.set(bucketKey, {
			date: bucketDate,
			value: point.value
		})
	}

	const aggregatedPoints = Array.from(bucketMap.values()).sort(
		(firstPoint, secondPoint) =>
			firstPoint.date.getTime() - secondPoint.date.getTime()
	)

	if (aggregatedPoints.length <= MAX_LABELED_POINTS) return aggregatedPoints
	return sampleEvenly(aggregatedPoints, MAX_LABELED_POINTS)
}

function sampleEvenly(points: PointData[], maxCount: number): PointData[] {
	if (points.length <= maxCount) return points

	const sampledPoints: PointData[] = []
	const lastIndex = points.length - 1

	for (let sampleIndex = 0; sampleIndex < maxCount; sampleIndex++) {
		const sourceIndex = Math.round((sampleIndex * lastIndex) / (maxCount - 1))
		sampledPoints.push(points[sourceIndex])
	}

	return sampledPoints
}

function formatChartXLabel(date: Date, points: PointData[]): string {
	if (points.length === 0) return formatDayChartLabel(date)

	const firstDate = points[0].date
	const lastDate = points[points.length - 1].date
	const spanInDays =
		(startOfDay(lastDate).getTime() - startOfDay(firstDate).getTime()) /
		(1000 * 60 * 60 * 24)

	if (spanInDays > 120) {
		return format(date, 'LLL', { locale: getDateFnsLocale() })
	}

	return formatDayChartLabel(date)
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

	const seriesData: ChartPoint[] = useMemo(() => {
		const filteredPoints = filterPointsByPeriod(activeData, selectedPeriod)
		const preparedPoints = aggregatePoints(filteredPoints)

		return preparedPoints.map((point) => ({
			label: formatChartXLabel(point.date, preparedPoints),
			value: point.value
		}))
	}, [activeData, selectedPeriod])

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

			<View style={{ height: 220 }}>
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

									<VictoryLine
										points={points.value}
										color={theme.colors.primary}
										strokeWidth={2.5}
									/>

									{points.value.map((point, index) => {
										if (point.y == null) return null

										const pointValueLabel = `${point.yValue}`
										const labelWidth = font
											? font.getTextWidth(pointValueLabel)
											: 0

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
