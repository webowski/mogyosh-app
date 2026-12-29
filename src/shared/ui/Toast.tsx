import { useUnistyles } from 'react-native-unistyles'
import { Toaster } from 'sonner-native'

import { STYLE_VARS } from '@/shared/styles/common'

export function Toast() {
	const { theme, rt } = useUnistyles()

	return (
		<Toaster
			position='bottom-center'
			// above bottom nav
			offset={STYLE_VARS.navPanelUnderlap + 12}
			theme={rt.themeName === 'dark' ? 'dark' : 'light'}
			duration={5000}
		/>
	)
}
