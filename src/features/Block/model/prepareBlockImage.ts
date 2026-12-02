import {
	ImageManipulator,
	SaveFormat,
	type ImageResult
} from 'expo-image-manipulator'

const MAX_IMAGE_DIMENSION = 1920
const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
const INITIAL_WEBP_QUALITY = 0.85
const MIN_WEBP_QUALITY = 0.4
const QUALITY_STEP = 0.1

export type PreparedBlockImage = {
	uri: string
	mimeType: string
	fileName: string
	width: number
	height: number
	byteSize: number
}

async function getUriByteSize(uri: string): Promise<number> {
	const response = await fetch(uri)
	const arrayBuffer = await response.arrayBuffer()
	return arrayBuffer.byteLength
}

function needsResize(width: number, height: number): boolean {
	return width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION
}

function getResizeTarget(
	width: number,
	height: number
): { width: number; height: number } {
	const longestSide = Math.max(width, height)
	const scale = MAX_IMAGE_DIMENSION / longestSide

	return {
		width: Math.max(1, Math.round(width * scale)),
		height: Math.max(1, Math.round(height * scale))
	}
}

async function saveAsWebp(
	sourceUri: string,
	quality: number,
	resizeTarget?: { width: number; height: number }
): Promise<ImageResult> {
	const context = ImageManipulator.manipulate(sourceUri)

	if (resizeTarget) {
		context.resize(resizeTarget)
	}

	const renderedImage = await context.renderAsync()
	return renderedImage.saveAsync({
		format: SaveFormat.WEBP,
		compress: quality
	})
}

/**
 * Ensures image fits within 1920x1920 and is at most 5 MB.
 * Always outputs WebP. Resizes first if needed, then reduces quality until size limit is met.
 */
export async function prepareBlockImage(params: {
	localUri: string
	width?: number | null
	height?: number | null
	mimeType?: string | null
	fileName?: string | null
	fileSize?: number | null
}): Promise<PreparedBlockImage> {
	const sourceUri = params.localUri
	const sourceWidth = params.width ?? 0
	const sourceHeight = params.height ?? 0

	const shouldResize =
		sourceWidth > 0 &&
		sourceHeight > 0 &&
		needsResize(sourceWidth, sourceHeight)

	const resizeTarget = shouldResize
		? getResizeTarget(sourceWidth, sourceHeight)
		: undefined

	let quality = INITIAL_WEBP_QUALITY
	let result = await saveAsWebp(sourceUri, quality, resizeTarget)
	let byteSize = await getUriByteSize(result.uri)

	// If still over 5 MB, step down quality until under limit or min quality.
	while (byteSize > MAX_IMAGE_BYTES && quality > MIN_WEBP_QUALITY + 0.001) {
		quality = Math.max(MIN_WEBP_QUALITY, quality - QUALITY_STEP)
		result = await saveAsWebp(sourceUri, quality, resizeTarget)
		byteSize = await getUriByteSize(result.uri)
	}

	// Edge case: no dimensions from picker — still try compress if file is large.
	if (
		!shouldResize &&
		(params.fileSize ?? 0) > MAX_IMAGE_BYTES &&
		byteSize > MAX_IMAGE_BYTES
	) {
		// Attempt a forced max-side resize based on result dimensions if available.
		if (
			result.width > MAX_IMAGE_DIMENSION ||
			result.height > MAX_IMAGE_DIMENSION
		) {
			const forcedTarget = getResizeTarget(result.width, result.height)
			quality = INITIAL_WEBP_QUALITY
			result = await saveAsWebp(sourceUri, quality, forcedTarget)
			byteSize = await getUriByteSize(result.uri)

			while (byteSize > MAX_IMAGE_BYTES && quality > MIN_WEBP_QUALITY + 0.001) {
				quality = Math.max(MIN_WEBP_QUALITY, quality - QUALITY_STEP)
				result = await saveAsWebp(sourceUri, quality, forcedTarget)
				byteSize = await getUriByteSize(result.uri)
			}
		}
	}

	const baseName = (params.fileName ?? 'image')
		.replace(/\.[^.]+$/, '')
		.replace(/[^\w.-]+/g, '_')

	return {
		uri: result.uri,
		mimeType: 'image/webp',
		fileName: `${baseName}.webp`,
		width: result.width,
		height: result.height,
		byteSize
	}
}
