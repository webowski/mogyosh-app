import { useUnistyles } from 'react-native-unistyles'
import { Toaster } from 'sonner-native'

export function AppToaster() {
	const { rt } = useUnistyles()

	return (
		<Toaster
			theme={rt.themeName === 'light' ? 'light' : 'dark'}
			position='bottom-center'
		/>
	)
}
