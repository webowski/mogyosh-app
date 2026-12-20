export type ShapeColorKey = 'primary' | 'primarySubtle' | 'success' | 'muted'

export interface ShapeState {
	x: number
	y: number
	width: number
	height: number
	radius: number
	color: ShapeColorKey
}

// Coordinates are offsets from the canvas center (top-left corner of the shape)
const createShape = (
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number,
	color: ShapeColorKey
): ShapeState => ({ x, y, width, height, radius, color })

// Every slide must contain the same number of shapes in the same order
export const SLIDE_SHAPES: ShapeState[][] = [
	// Slide 0: calendar + tasks
	[
		createShape(-90, -70, 180, 140, 16, 'primarySubtle'),
		createShape(-70, -50, 36, 28, 6, 'primary'),
		createShape(-20, -50, 36, 28, 6, 'success'),
		createShape(54, -71, 32, 32, 16, 'primary'),
		createShape(30, 10, 40, 28, 6, 'muted'),
		createShape(-70, 10, 36, 28, 6, 'muted')
	],
	// Slide 1: editor blocks
	[
		createShape(-85, -75, 170, 28, 8, 'primarySubtle'),
		createShape(-85, -35, 170, 44, 8, 'primarySubtle'),
		createShape(-62, 23, 44, 44, 22, 'primarySubtle'),
		createShape(23, 23, 44, 44, 22, 'primarySubtle'),
		createShape(-54, 31, 28, 28, 14, 'primary'),
		createShape(31, 31, 28, 28, 14, 'success')
	],
	// Slide 2: statistics
	[
		createShape(-70, 25, 22, 30, 6, 'primary'),
		createShape(-32, 7, 22, 48, 6, 'success'),
		createShape(6, -11, 22, 66, 6, 'primary'),
		createShape(44, -29, 22, 84, 6, 'success'),
		createShape(-75, -75, 36, 36, 18, 'primary'),
		createShape(39, -75, 32, 32, 16, 'success')
	],
	// Slide 3: schema
	[
		createShape(-28, -28, 56, 56, 28, 'primary'),
		createShape(-91, -71, 32, 32, 16, 'primarySubtle'),
		createShape(66, -54, 28, 28, 14, 'primarySubtle'),
		createShape(-88, 37, 36, 36, 18, 'primarySubtle'),
		createShape(60, 35, 30, 30, 15, 'primarySubtle'),
		createShape(-12, -92, 24, 24, 12, 'success')
	],
	// Slide 4: ready
	[
		createShape(-40, -40, 80, 80, 40, 'success'),
		createShape(-40, 60, 20, 20, 10, 'primary'),
		createShape(-10, 60, 20, 20, 10, 'primarySubtle'),
		createShape(20, 60, 20, 20, 10, 'primarySubtle'),
		createShape(-75, -70, 16, 16, 8, 'primarySubtle'),
		createShape(59, -70, 16, 16, 8, 'primary')
	]
]
