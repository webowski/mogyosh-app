import { useQuery } from '@tanstack/react-query'

export type LinkShortcut = {
	title: string | null
	siteName: string
	faviconUrl: string
}

export function normalizeLinkUrl(value: string): string {
	const trimmedValue = value.trim()
	if (!trimmedValue) return ''
	return /^https?:\/\//i.test(trimmedValue)
		? trimmedValue
		: `https://${trimmedValue}`
}

export function getLinkHostname(url: string): string {
	return url
		.replace(/^https?:\/\//i, '')
		.split(/[/?#]/)[0]
		.replace(/^www\./i, '')
}

async function fetchJson(requestUrl: string) {
	const response = await fetch(requestUrl)
	if (!response.ok) throw new Error(`Request failed: ${response.status}`)
	return response.json()
}

async function fetchLinkShortcut(url: string): Promise<LinkShortcut> {
	const hostname = getLinkHostname(url)
	const faviconUrl = `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`
	const encodedUrl = encodeURIComponent(url)

	// 1. oEmbed (YouTube, Vimeo, etc.)
	try {
		const oEmbedJson = await fetchJson(
			`https://noembed.com/embed?url=${encodedUrl}`
		)
		if (oEmbedJson.title) {
			return {
				title: oEmbedJson.title,
				siteName: oEmbedJson.provider_name ?? hostname,
				faviconUrl
			}
		}
	} catch (error) {
		console.warn('oEmbed preview failed:', error)
	}

	// 2. Generic page metadata
	const microlinkJson = await fetchJson(
		`https://api.microlink.io/?url=${encodedUrl}`
	)
	if (microlinkJson.status !== 'success') {
		throw new Error('Microlink preview failed')
	}

	return {
		title: microlinkJson.data?.title ?? null,
		siteName: microlinkJson.data?.publisher ?? hostname,
		faviconUrl
	}
}

export function useLinkShortcut(url: string) {
	return useQuery({
		queryKey: ['link-preview', url],
		queryFn: () => fetchLinkShortcut(url),
		enabled: Boolean(url),
		staleTime: Infinity,
		gcTime: 1000 * 60 * 60 * 24,
		retry: false
	})
}
