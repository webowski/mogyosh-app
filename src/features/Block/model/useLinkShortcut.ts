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

async function fetchLinkShortcut(url: string): Promise<LinkShortcut> {
	const hostname = getLinkHostname(url)
	const faviconUrl = `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`

	const response = await fetch(
		`https://api.microlink.io/?url=${encodeURIComponent(url)}`
	)
	if (!response.ok) throw new Error(`Link preview failed: ${response.status}`)

	const json = await response.json()

	return {
		title: json.data?.title ?? null,
		siteName: json.data?.publisher ?? hostname,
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
