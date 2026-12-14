import type { Interval, Locale } from 'date-fns'
import {
	differenceInCalendarDays,
	eachDayOfInterval,
	eachMonthOfInterval,
	eachWeekOfInterval,
	format,
	getISOWeek,
	startOfDay,
	subDays,
	subMonths,
	subYears
} from 'date-fns'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import type { SkFont } from 'react-native-skia'
import {
	Circle,
	matchFont,
	RoundedRect,
	Shadow,
	Line as SkiaLine,
	Text as SkiaText,
	useFont,
	vec
} from 'react-native-skia'
import { useUnistyles } from 'react-native-unistyles'
import {
	CartesianChart,
	Line,
	Scatter,
	useChartPressState,
	useChartTransformState
} from 'victory-native'

import { BlockEntity } from '@/shared/domain/block'
import { enUS, ru } from 'date-fns/locale'
import { SharedValue, useDerivedValue } from 'react-native-reanimated'
import { findUnitById } from '../domain/units'

type PointData = {
	date: Date
	value: number
}

type ChartPoint = {
	timestamp: number
	pointValue: number
}

type ChartMode = 'value' | 'count'

type ChartPeriod = '7d' | '1mo' | '3mo' | '1y'

type ChartProps = {
	valuesData: PointData[]
	countData?: PointData[]
	blockData: BlockEntity
}

const AXIS_FONT_SIZE = 11

type PeriodConfig = {
	getStartDate: (endDate: Date) => Date
	getTickDates: (interval: Interval) => Date[]
	labelFormat: string
}

const START_LINE_COLOR = '#E5484D'
const GOAL_LINE_COLOR = '#30A46C'
// Reference lines are drawn inside the transformed group, so they must extend far beyond the visible area
const REFERENCE_LINE_EXTENT = 100000
const Y_AXIS_TICK_COUNT = 5
const BADGE_OFFSET = 8
const BADGE_HEIGHT = 48
const BADGE_RADIUS = 8
const BADGE_PADDING_HORIZONTAL = 10
const BADGE_PADDING_VERTICAL = 8
const BADGE_VALUE_FONT_SIZE = 18
const BADGE_DATE_FONT_SIZE = 13
const BADGE_HIDE_DELAY_MS = 3000
// Tooltip circle radius plus a small gap
const BADGE_POINT_CLEARANCE = 24

const PERIOD_OPTIONS: { period: ChartPeriod; labelKey: string }[] = [
	{ period: '7d', labelKey: 'chart.period.7d' },
	{ period: '1mo', labelKey: 'chart.period.1mo' },
	{ period: '3mo', labelKey: 'chart.period.3mo' },
	{ period: '1y', labelKey: 'chart.period.1y' }
]

const PERIOD_CONFIGS: Record<ChartPeriod, PeriodConfig> = {
	'7d': {
		getStartDate: (endDate) => subDays(endDate, 7),
		// Every second day counting back from the interval end to avoid label overlap
		getTickDates: (interval) =>
			eachDayOfInterval(interval).filter(
				(date) => differenceInCalendarDays(interval.end, date) % 2 === 0
			),
		labelFormat: 'd MMM'
	},
	'1mo': {
		getStartDate: (endDate) => subMonths(endDate, 1),
		getTickDates: (interval) =>
			eachWeekOfInterval(interval, { weekStartsOn: 1 }),
		labelFormat: 'd MMM'
	},
	'3mo': {
		getStartDate: (endDate) => subMonths(endDate, 3),
		getTickDates: (interval) =>
			eachWeekOfInterval(interval, { weekStartsOn: 1 }).filter(
				(date) => getISOWeek(date) % 2 === 0
			),
		labelFormat: 'd MMM'
	},
	'1y': {
		getStartDate: (endDate) => subYears(endDate, 1),
		getTickDates: (interval) =>
			eachMonthOfInterval(interval).filter((date) => date.getMonth() % 2 === 0),
		labelFormat: 'd MMM'
	}
}

// Maps i18n language codes to date-fns locales
const DATE_LOCALES: Record<string, Locale> = {
	ru,
	en: enUS
}

// Returns evenly spaced "nice" tick values (1, 2, 5 * 10^n) inside the domain
function getNiceTickValues(
	minValue: number,
	maxValue: number,
	targetCount: number
) {
	const rawStep = (maxValue - minValue) / (targetCount - 1)
	const magnitude = 10 ** Math.floor(Math.log10(rawStep))
	const normalizedStep = rawStep / magnitude
	const niceMultiplier =
		normalizedStep <= 1
			? 1
			: normalizedStep <= 2
				? 2
				: normalizedStep <= 5
					? 5
					: 10
	const step = niceMultiplier * magnitude
	const firstTick = Math.ceil(minValue / step) * step
	const tickCount = Math.floor((maxValue - firstTick) / step) + 1

	return Array.from({ length: Math.max(tickCount, 0) }, (_, index) =>
		Number((firstTick + index * step).toFixed(10))
	)
}

// Formats seconds as HH:MM:SS, runs on UI thread
function formatDurationValue(totalSecondsValue: number) {
	'worklet'
	const totalSeconds = Math.floor(totalSecondsValue)
	const hours = Math.floor(totalSeconds / 3600)
	const minutes = Math.floor((totalSeconds % 3600) / 60)
	const seconds = totalSeconds % 60

	return [hours, minutes, seconds]
		.map((part) => String(part).padStart(2, '0'))
		.join(':')
}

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
	const { t, i18n } = useTranslation()
	const dateLocale = DATE_LOCALES[i18n.language.split('-')[0]] ?? enUS
	const webFont = useFont(webFontSource, AXIS_FONT_SIZE)
	const font = Platform.OS === 'web' ? webFont : nativeFont

	const hasValueData = valuesData.length > 0
	const hasCountData = (countData?.length ?? 0) > 0
	const isSwitchable = blockData.type === 'c' && hasValueData && hasCountData

	const [selectedMode, setSelectedMode] = useState<ChartMode>('value')
	const [selectedPeriod, setSelectedPeriod] = useState<ChartPeriod>('1mo')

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

	const unit = findUnitById(blockData.settings.units)
	const unitLabel =
		activeMode === 'count' ? t('units.reps') : unit ? t(unit.labelKey) : ''
	// Stopwatch stores milliseconds, timer stores seconds
	const durationSecondsDivisor =
		blockData.type === 'sw' ? 1000 : blockData.type === 't' ? 1 : undefined

	// All raw points
	const seriesData: ChartPoint[] = useMemo(() => {
		return activeData.map((point) => ({
			timestamp: startOfDay(point.date).getTime(),
			pointValue: point.value
		}))
	}, [activeData])

	const values = seriesData.map((point) => point.pointValue)

	const referenceValues = [startReference, goalReference].filter(
		(value): value is number => typeof value === 'number'
	)
	const allValues = [...values, ...referenceValues]
	const minValue = allValues.length > 0 ? Math.min(...allValues) : 0
	const maxValue = allValues.length > 0 ? Math.max(...allValues) : 1
	const yPadding = (maxValue - minValue) * 0.1 || 1
	const yDomain: [number, number] = [minValue - yPadding, maxValue + yPadding]

	// Period controls only the viewport window, the series stays whole
	const periodConfig = PERIOD_CONFIGS[selectedPeriod]
	const lastTimestamp = seriesData.at(-1)?.timestamp ?? 0
	const viewportEndTimestamp = Math.max(
		startOfDay(new Date()).getTime(),
		lastTimestamp
	)
	const viewportStartTimestamp = periodConfig
		.getStartDate(new Date(viewportEndTimestamp))
		.getTime()
	const domainStartTimestamp = Math.min(
		seriesData[0]?.timestamp ?? viewportStartTimestamp,
		viewportStartTimestamp
	)

	const xTickValues = periodConfig
		.getTickDates({ start: domainStartTimestamp, end: viewportEndTimestamp })
		.map((date) => date.getTime())

	return (
		<View
			style={{
				backgroundColor: theme.colors.surface,
				borderRadius: 8,
				paddingTop: 12,
				paddingHorizontal: 12,
				paddingBottom: 12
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
					<ChartCanvas
						// Remount resets pan / pinch transform when period or mode changes
						key={`${selectedPeriod}-${activeMode}`}
						seriesData={seriesData}
						font={font}
						xDomain={[domainStartTimestamp, viewportEndTimestamp]}
						yDomain={yDomain}
						viewportXDomain={[viewportStartTimestamp, viewportEndTimestamp]}
						labelFormat={periodConfig.labelFormat}
						dateLocale={dateLocale}
						unitLabel={unitLabel}
						durationSecondsDivisor={durationSecondsDivisor}
						xTickValues={xTickValues}
						startReference={startReference}
						goalReference={goalReference}
					/>
				)}
			</View>

			<View
				style={{
					flexDirection: 'row',
					flexWrap: 'wrap',
					gap: 8,
					marginTop: 12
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
		</View>
	)
}

type ChartCanvasProps = {
	seriesData: ChartPoint[]
	font: SkFont | null
	xDomain: [number, number]
	yDomain: [number, number]
	viewportXDomain: [number, number]
	labelFormat: string
	dateLocale: Locale
	unitLabel: string
	durationSecondsDivisor?: number
	xTickValues: number[]
	startReference?: number
	goalReference?: number
}

function ChartCanvas({
	seriesData,
	font,
	xDomain,
	yDomain,
	viewportXDomain,
	labelFormat,
	dateLocale,
	unitLabel,
	durationSecondsDivisor,
	xTickValues,
	startReference,
	goalReference
}: ChartCanvasProps) {
	const { theme } = useUnistyles()

	const chartValueFont = matchFont({
		fontFamily: Platform.select({
			ios: 'Helvetica Neue',
			android: 'sans-serif'
		})!,
		fontSize: BADGE_VALUE_FONT_SIZE,
		fontWeight: '500'
	})

	const chartDateFont = matchFont({
		fontFamily: Platform.select({
			ios: 'Helvetica Neue',
			android: 'sans-serif'
		})!,
		fontSize: BADGE_DATE_FONT_SIZE,
		fontWeight: 'normal'
	})

	// Pan / pinch only on X so vertical ScrollView keeps working
	const { state: transformState } = useChartTransformState()
	const yTickValues = getNiceTickValues(
		yDomain[0],
		yDomain[1],
		Y_AXIS_TICK_COUNT
	)

	const { state: pressState, isActive } = useChartPressState({
		x: 0,
		y: { pointValue: 0 }
	})

	const [isBadgeVisible, setIsBadgeVisible] = useState(false)

	// Badge appears on press and stays visible for a while after release
	useEffect(() => {
		if (isActive) {
			setIsBadgeVisible(true)
			return
		}

		const timeoutId = setTimeout(() => {
			setIsBadgeVisible(false)
		}, BADGE_HIDE_DELAY_MS)

		return () => clearTimeout(timeoutId)
	}, [isActive])

	// Date formatting is not a worklet, so labels are precomputed on JS side
	const dateLabels = useMemo(() => {
		const labels: Record<number, string> = {}
		for (const point of seriesData) {
			labels[point.timestamp] = format(
				new Date(point.timestamp),
				'd MMM yyyy',
				{
					locale: dateLocale
				}
			).replace('.', '')
		}
		return labels
	}, [seriesData, dateLocale])

	const valueText = useDerivedValue(() => {
		const pointValue = pressState.y.pointValue.value.value

		if (durationSecondsDivisor !== undefined) {
			return formatDurationValue(pointValue / durationSecondsDivisor)
		}

		const roundedValue = Math.round(pointValue * 100) / 100
		return unitLabel ? `${roundedValue} ${unitLabel}` : `${roundedValue}`
	}, [pressState, unitLabel, durationSecondsDivisor])

	const dateText = useDerivedValue(() => {
		return dateLabels[pressState.x.value.value] ?? ''
	}, [pressState, dateLabels])

	return (
		<CartesianChart
			data={seriesData}
			xKey='timestamp'
			yKeys={['pointValue']}
			domain={{ x: xDomain, y: yDomain }}
			viewport={{ x: viewportXDomain, y: yDomain }}
			domainPadding={{ left: 8, right: 8, top: 8, bottom: 8 }}
			axisOptions={{
				font,
				tickCount: { x: xTickValues.length, y: yTickValues.length },
				tickValues: { x: xTickValues, y: yTickValues },
				formatXLabel: (timestamp) =>
					format(new Date(timestamp), labelFormat, {
						locale: dateLocale
					}).replace('.', ''),
				formatYLabel: (value) =>
					durationSecondsDivisor !== undefined
						? formatDurationValue(Number(value) / durationSecondsDivisor)
						: String(value),
				axisSide: { x: 'bottom', y: 'left' },
				labelPosition: { x: 'outset', y: 'outset' },
				labelColor: theme.colors.minor,
				lineColor: theme.colors.borderSubtle,
				lineWidth: { grid: { x: 0, y: StyleSheet.hairlineWidth }, frame: 0 }
			}}
			// transformState={transformState}
			// transformConfig={{
			// 	pan: { dimensions: 'x', activateAfterLongPress: 150 },
			// 	pinch: { dimensions: 'x' }
			// }}
			chartPressState={pressState}
		>
			{({ points, yScale, chartBounds }) => (
				<>
					{startReference !== undefined && (
						<SkiaLine
							p1={vec(
								chartBounds.left - REFERENCE_LINE_EXTENT,
								yScale(startReference)
							)}
							p2={vec(
								chartBounds.right + REFERENCE_LINE_EXTENT,
								yScale(startReference)
							)}
							color={START_LINE_COLOR}
							strokeWidth={1}
						/>
					)}

					{goalReference !== undefined && (
						<SkiaLine
							p1={vec(
								chartBounds.left - REFERENCE_LINE_EXTENT,
								yScale(goalReference)
							)}
							p2={vec(
								chartBounds.right + REFERENCE_LINE_EXTENT,
								yScale(goalReference)
							)}
							color={GOAL_LINE_COLOR}
							strokeWidth={1}
						/>
					)}

					{/* <Area
						points={points.value}
						y0={chartBounds.bottom}
						curveType='monotoneX'
						opacity={0.18}
					>
						<LinearGradient
							start={vec(0, chartBounds.top)}
							end={vec(0, chartBounds.bottom)}
							colors={[theme.colors.primary, 'hsla(225, 100%, 70%, 0)']}
						/>
					</Area> */}

					<Line
						points={points.pointValue}
						color={theme.colors.primary}
						strokeWidth={3}
						curveType='monotoneX'
					/>

					<Scatter
						points={points.pointValue}
						radius={4}
						color={theme.colors.surface}
						style='fill'
					/>

					<Scatter
						points={points.pointValue}
						radius={3}
						color={theme.colors.primary}
						strokeWidth={3}
						style='stroke'
					/>

					{isBadgeVisible && (
						<>
							<ChartTooltip
								x={pressState.x.position}
								y={pressState.y.pointValue.position}
							/>

							<ChartValueBadge
								pointX={pressState.x.position}
								pointY={pressState.y.pointValue.position}
								minX={chartBounds.left}
								maxX={chartBounds.right}
								minY={chartBounds.top}
								maxY={chartBounds.bottom}
								valueText={valueText}
								dateText={dateText}
								valueFont={chartValueFont}
								dateFont={chartDateFont}
							/>
						</>
					)}
				</>
			)}
		</CartesianChart>
	)
}

type ChartTooltipProps = {
	x: SharedValue<number>
	y: SharedValue<number>
}

const ChartTooltip = ({ x, y }: ChartTooltipProps) => {
	const { theme } = useUnistyles()
	return (
		<Circle cx={x} cy={y} r={16} color={theme.colors.primary} opacity={0.45} />
	)
}

type ChartValueBadgeProps = {
	pointX: SharedValue<number>
	pointY: SharedValue<number>
	minX: number
	maxX: number
	minY: number
	maxY: number
	valueText: SharedValue<string>
	dateText: SharedValue<string>
	valueFont: SkFont
	dateFont: SkFont
}

function ChartValueBadge({
	pointX,
	pointY,
	minX,
	maxX,
	minY,
	maxY,
	valueText,
	dateText,
	valueFont,
	dateFont
}: ChartValueBadgeProps) {
	const { theme } = useUnistyles()

	// Badge width follows the widest of the two text lines
	const badgeWidth = useDerivedValue(() => {
		const valueWidth = valueFont.measureText(valueText.value).width
		const dateWidth = dateFont.measureText(dateText.value).width
		return Math.max(valueWidth, dateWidth) + BADGE_PADDING_HORIZONTAL * 2
	})

	// Center badge on the pressed point and keep it inside chart bounds
	const badgeX = useDerivedValue(() => {
		const centeredX = pointX.value - badgeWidth.value / 2
		return Math.min(Math.max(centeredX, minX), maxX - badgeWidth.value)
	})

	const textX = useDerivedValue(() => badgeX.value + BADGE_PADDING_HORIZONTAL)

	// Badge keeps the same distance from the point: above by default, below when there is no room on top
	const badgeY = useDerivedValue(() => {
		const aboveY = pointY.value - BADGE_POINT_CLEARANCE - BADGE_HEIGHT
		const belowY = pointY.value + BADGE_POINT_CLEARANCE
		const hasRoomAbove = aboveY >= minY + BADGE_OFFSET

		return hasRoomAbove ? aboveY : Math.min(belowY, maxY - BADGE_HEIGHT)
	})

	const valueBaselineY = useDerivedValue(
		() => badgeY.value + BADGE_PADDING_VERTICAL + 13
	)
	const dateBaselineY = useDerivedValue(
		() => badgeY.value + BADGE_HEIGHT - BADGE_PADDING_VERTICAL - 2
	)

	return (
		<>
			<RoundedRect
				x={badgeX}
				y={badgeY}
				width={badgeWidth}
				height={BADGE_HEIGHT}
				r={BADGE_RADIUS}
				color={theme.colors.surface}
			>
				<Shadow dx={0} dy={2} blur={6} color='rgba(0, 0, 0, 0.12)' />
			</RoundedRect>
			<RoundedRect
				x={badgeX}
				y={badgeY}
				width={badgeWidth}
				height={BADGE_HEIGHT}
				r={BADGE_RADIUS}
				color={theme.colors.borderSubtle}
				style='stroke'
				strokeWidth={StyleSheet.hairlineWidth}
			/>
			<SkiaText
				x={textX}
				y={valueBaselineY}
				font={valueFont}
				text={valueText}
				color={theme.colors.primary}
			/>
			<SkiaText
				x={textX}
				y={dateBaselineY}
				font={dateFont}
				text={dateText}
				color={theme.colors.minor}
			/>
		</>
	)
}
