export type ShapeColorKey =
	| 'primary'
	| 'primarySubtle'
	| 'success'
	| 'muted'
	| 'surface'

export interface ShapeState {
	x: number
	y: number
	width: number
	height: number
	radius: number
	color: ShapeColorKey
	opacity: number
}

// Coordinates are offsets from the canvas center (top-left corner of the shape)
const createShape = (
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number,
	color: ShapeColorKey,
	opacity = 1
): ShapeState => ({ x, y, width, height, radius, color, opacity })

// Hidden shape stays in place and only fades in/out, so it never "flies" around
const hiddenShape = (shape: ShapeState): ShapeState => ({
	...shape,
	opacity: 0
})

// Shapes that exist only on the schema slide
const SCHEMA_BRANCH_TOP = createShape(-52, -62, 36, 4, 2, 'primarySubtle')
const SCHEMA_BRANCH_MIDDLE = createShape(-52, -2, 36, 4, 2, 'primarySubtle')
const SCHEMA_BRANCH_BOTTOM = createShape(-52, 58, 36, 4, 2, 'primarySubtle')
const SCHEMA_ROOT_CONNECTOR = createShape(-64, -2, 12, 4, 2, 'primarySubtle')

// Every slide must contain the same number of shapes in the same order.
// Slots: 0 container, 1 header, 2-7 cells, 8-11 details, 12-15 extras
export const SLIDE_SHAPES: ShapeState[][] = [
	// Slide 0: calendar + task list
	[
		createShape(-150, -64, 150, 124, 16, 'primarySubtle'),
		createShape(-150, -64, 150, 28, 12, 'primary'),
		createShape(-140, -24, 38, 34, 8, 'surface'),
		createShape(-94, -24, 38, 34, 8, 'surface'),
		createShape(-48, -24, 38, 34, 8, 'surface'),
		createShape(-140, 18, 38, 34, 8, 'surface'),
		createShape(-94, 18, 38, 34, 8, 'success'),
		createShape(-48, 18, 38, 34, 8, 'surface'),
		createShape(20, -64, 130, 30, 10, 'primarySubtle'),
		createShape(20, -26, 130, 30, 10, 'primarySubtle'),
		createShape(20, 12, 130, 30, 10, 'primarySubtle'),
		createShape(122, 50, 24, 24, 12, 'primary'),
		createShape(30, -56, 14, 14, 7, 'success'),
		createShape(30, -18, 14, 14, 7, 'primary'),
		createShape(30, 20, 14, 14, 7, 'muted'),
		hiddenShape(SCHEMA_ROOT_CONNECTOR)
	],
	// Slide 1: task editor (text, list, counter, timer, image)
	[
		createShape(-120, -80, 240, 160, 16, 'primarySubtle'),
		createShape(-104, -66, 120, 16, 8, 'primary'),
		createShape(-104, -42, 192, 8, 4, 'surface'),
		createShape(-104, -28, 160, 8, 4, 'surface'),
		createShape(-104, -14, 120, 8, 4, 'surface'),
		createShape(-82, 8, 90, 8, 4, 'surface'),
		createShape(-82, 32, 70, 8, 4, 'surface'),
		createShape(-104, 54, 72, 20, 10, 'primary'),
		createShape(-104, 4, 16, 16, 8, 'success'),
		createShape(-104, 28, 16, 16, 8, 'muted'),
		createShape(16, 2, 88, 48, 10, 'primary'),
		createShape(-26, 54, 72, 20, 10, 'success'),
		createShape(72, 8, 14, 14, 7, 'surface'),
		createShape(-98, 58, 12, 12, 6, 'surface'),
		createShape(-20, 58, 12, 12, 6, 'surface'),
		hiddenShape(SCHEMA_ROOT_CONNECTOR)
	],
	// Slide 2: statistics
	[
		createShape(-120, -80, 240, 160, 16, 'primarySubtle'),
		createShape(-104, -66, 100, 16, 8, 'primary'),
		createShape(-100, 32, 22, 24, 6, 'primary'),
		createShape(-66, 16, 22, 40, 6, 'primary'),
		createShape(-32, 24, 22, 32, 6, 'primary'),
		createShape(2, 0, 22, 56, 6, 'primary'),
		createShape(36, 8, 22, 48, 6, 'primary'),
		createShape(70, -16, 22, 72, 6, 'success'),
		createShape(56, -68, 48, 20, 10, 'success'),
		createShape(-104, -44, 8, 8, 4, 'success'),
		createShape(-104, 60, 208, 4, 2, 'surface'),
		createShape(-90, -44, 60, 8, 4, 'surface'),
		createShape(-104, 12, 208, 3, 2, 'success'),
		createShape(73, -34, 16, 16, 8, 'primary'),
		hiddenShape(SCHEMA_BRANCH_BOTTOM),
		hiddenShape(SCHEMA_ROOT_CONNECTOR)
	],
	// Slide 3: schema with priorities
	[
		createShape(-120, -26, 56, 52, 14, 'primary'),
		createShape(-52, -62, 4, 124, 2, 'primarySubtle'),
		createShape(-16, -78, 120, 36, 10, 'primary'),
		createShape(-16, -18, 120, 36, 10, 'primarySubtle'),
		createShape(-16, 42, 120, 36, 10, 'muted'),
		createShape(116, -72, 24, 24, 12, 'primary'),
		createShape(116, -12, 24, 24, 12, 'primarySubtle'),
		createShape(116, 48, 24, 24, 12, 'muted'),
		createShape(-6, -67, 14, 14, 7, 'surface'),
		createShape(-6, -7, 14, 14, 7, 'surface'),
		createShape(-6, 53, 14, 14, 7, 'surface'),
		createShape(84, -67, 14, 14, 7, 'success'),
		SCHEMA_BRANCH_TOP,
		SCHEMA_BRANCH_MIDDLE,
		SCHEMA_BRANCH_BOTTOM,
		SCHEMA_ROOT_CONNECTOR
	],
	// Slide 4: motivation (target, path, flag)
	[
		createShape(-80, -80, 160, 160, 80, 'primarySubtle'),
		createShape(-56, -56, 112, 112, 56, 'surface'),
		createShape(-32, -32, 64, 64, 32, 'primary'),
		createShape(-12, -12, 24, 24, 12, 'success'),
		createShape(60, -84, 4, 40, 2, 'primary'),
		createShape(92, 30, 14, 14, 7, 'primary'),
		createShape(108, 44, 12, 12, 6, 'primary'),
		createShape(124, 58, 10, 10, 5, 'primarySubtle'),
		createShape(64, -84, 26, 16, 4, 'success'),
		createShape(-112, -60, 10, 10, 5, 'success'),
		createShape(-124, 10, 8, 8, 4, 'primary'),
		createShape(-98, 52, 10, 10, 5, 'primarySubtle'),
		hiddenShape(SCHEMA_BRANCH_TOP),
		hiddenShape(SCHEMA_BRANCH_MIDDLE),
		hiddenShape(SCHEMA_BRANCH_BOTTOM),
		hiddenShape(SCHEMA_ROOT_CONNECTOR)
	]
]
