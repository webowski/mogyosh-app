export function getQueryParams(input: string) {
	const url = new URL(input, 'https://phony.example')

	const errorCode = url.searchParams.get('errorCode')
	url.searchParams.delete('errorCode')

	const params: Record<string, string> = {}

	url.searchParams.forEach((value, key) => {
		params[key] = value
	})

	// Hash values override search values
	new URLSearchParams(url.hash.replace(/^#/, '')).forEach((value, key) => {
		params[key] = value
	})

	return { errorCode, params }
}
