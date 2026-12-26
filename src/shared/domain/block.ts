import type { EnrichedMarkdownTextInputInstance } from 'react-native-enriched-markdown'

import { BlockId, BlockStateId, TaskId } from './ids'
import { TaskState } from './task'

export type BlockType =
	| 'p'
	| 'h1'
	| 'h2'
	| 'h3'
	| 'h4'
	| 'ul'
	| 'ol'
	| 'e' // expandable
	| 'h1e' // h1 expandable
	| 'h2e'
	| 'h3e'
	| 'h4e'
	| 't' // timer
	| 'sw' // stopwatch
	| 'c' // counter
	| 'img' // image
	| 'lnk'

export type BlockStateEntity = {
	id: BlockStateId
	task_id: TaskId
	state: TaskState
	state_date?: string | null
	created_at: string
}

export type CommonBlockSettings = {
	checkable?: boolean
	journaled?: boolean
	in_stats?: boolean
}

export type TimerDirection = 'increasing' | 'decreasing'

export type ValueUnits =
	| 'reps'
	| 'kg'
	| 'g'
	| 'lb'
	| 'oz'
	| 'km'
	| 'm'
	| 'mi'
	| 'ft'
	| 'l'
	| 'ml'
	| 'gal'
	| 'floz'
	| 'pcs'

export type CountUnits = 'reps' | 'pcs'

export type TimerBlockSettings = {
	duration?: number
	timerDirection?: TimerDirection
}

export type StopwatchBlockSettings = {
	duration?: number
}

export type CounterBlockSettings = {
	value?: number
	units?: ValueUnits
	goal?: number
	count?: number
	countUnits?: CountUnits
	countGoal?: number
}

export type LinkViewMode = 'shortcut' | 'url'

export type LinkBlockSettings = {
	linkViewMode?: LinkViewMode
}

// Loose superset used across UI components (data.settings?.duration и т.п.) —
// какие поля реально есть, определяется block.type, а не типом на уровне TS
export type BlockSettings = Partial<TimerBlockSettings> &
	Partial<CounterBlockSettings> &
	Partial<LinkBlockSettings>

export type BlockMonthStateEntity = {
	block_id: BlockId
	month: string | null // "2026-07-01"
	encoding: number
	state: string // hex-encoded bytea, e.g. "\\x01000200c301c2..."
	created_at: string
	updated_at: string
}

export type BlockEntity = {
	id: BlockId
	task_id: TaskId
	parent_id?: BlockId | null
	type: BlockType
	text_content: string
	checkable: boolean
	journaled: boolean
	in_stats: boolean
	settings: BlockSettings
	priority?: number | null
	sort_order: string | null
	states?: BlockMonthStateEntity[]
	// schedules?: BlockScheduleEntity[]
	created_at: string
	updated_at?: string | null
}

export type BlockRow = {
	id: BlockId
	task_id: TaskId
	parent_id: BlockId | null
	type: BlockType
	text_content: string
	settings: string // hex-encoded bytea, decoded via decodeBlockSettingsFromHex(type, settings)
	checkable: boolean
	journaled: boolean
	in_stats: boolean
	priority: number
	sort_order: string | null
	block_states: BlockMonthStateEntity[]
	// schedules: BlockScheduleEntity[]
	created_at: string
	updated_at: string
}

export type BlockCreatePayload = {
	text_content: string
	type?: BlockType
	task_id?: string | null
	parent_id?: string | null
	optimisticId?: string
	sort_order?: string | null
	checkable?: boolean
	journaled?: boolean
	in_stats?: boolean
	settings?: BlockSettings
}

export type ExampleBlock = BlockCreatePayload & {
	children?: ExampleBlock[]
}

export type BlockInsert = {
	id: BlockId
	text_content: string
	type: BlockType
}

export type BlockUpdate = {
	id: BlockId
	text_content?: string
	type?: BlockType
}

export type BlockData = BlockEntity & {
	children: BlockData[]
	stableKey?: string
}

export type BlockProps = {
	data: BlockData
	onCheckToggle?: (checked: boolean) => void
	onAddAfter?: (textAfterCursor?: string) => void
	onRemove?: () => void
	pendingFocusId?: React.RefObject<BlockId | null>
}

export type BlockInputRef =
	| EnrichedMarkdownTextInputInstance
	| HTMLDivElement
	| null

export type BlockInputRefsMap = Map<BlockId, React.RefObject<BlockInputRef>>

export type StatsTextItem = {
	kind: 'text'
	block: BlockEntity
}

export type StatsChartItem = {
	kind: 'chart'
	block: BlockEntity
	series: { date: Date; value: number }[]
	countSeries?: { date: Date; value: number }[]
}

export type StatsCalendarItem = {
	kind: 'calendar'
	block: BlockEntity
	/** Days with known completed state (true = filled, false = empty) */
	completedDays: { date: Date; completed: boolean }[]
}

/** Flat Progress row in document order */
export type StatsItem = StatsTextItem | StatsChartItem | StatsCalendarItem
