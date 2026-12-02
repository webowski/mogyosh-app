import { supabaseClient } from '@/shared/api/supabaseClient'

const BLOCK_IMAGES_BUCKET = 'block-images'

function getFileExtension(
	mimeType: string | null | undefined,
	fileName?: string | null
): string {
	if (mimeType === 'image/webp' || fileName?.toLowerCase().endsWith('.webp')) {
		return 'webp'
	}

	if (fileName) {
		const parts = fileName.split('.')
		if (parts.length > 1) {
			return parts[parts.length - 1]!.toLowerCase()
		}
	}

	switch (mimeType) {
		case 'image/png':
			return 'png'
		case 'image/webp':
			return 'webp'
		case 'image/gif':
			return 'gif'
		case 'image/heic':
			return 'heic'
		case 'image/heif':
			return 'heif'
		case 'image/jpeg':
		default:
			return 'jpg'
	}
}

export async function uploadBlockImage(params: {
	userId: string
	blockId: string
	localUri: string
	mimeType?: string | null
	fileName?: string | null
}): Promise<string> {
	const { userId, blockId, localUri, mimeType, fileName } = params

	const extension = getFileExtension(mimeType, fileName)
	const objectPath = `${userId}/${blockId}/${Date.now()}.${extension}`

	const response = await fetch(localUri)
	const arrayBuffer = await response.arrayBuffer()

	const { error } = await supabaseClient.storage
		.from(BLOCK_IMAGES_BUCKET)
		.upload(objectPath, arrayBuffer, {
			contentType: mimeType ?? 'image/jpeg',
			upsert: false
		})

	if (error) {
		throw error
	}

	const { data } = supabaseClient.storage
		.from(BLOCK_IMAGES_BUCKET)
		.getPublicUrl(objectPath)

	return data.publicUrl
}
