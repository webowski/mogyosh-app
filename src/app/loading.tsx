import { ActivityIndicator, View } from 'react-native'
import { useUnistyles } from 'react-native-unistyles'

import { STATIC_COLORS } from '@/shared/styles/themes'

export default function LoadingScreen() {
	const { theme } = useUnistyles()

	return (
		<View
			pointerEvents='none'
			style={{
				position: 'absolute',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				justifyContent: 'center',
				alignItems: 'center',
				backgroundColor: theme.colors.primary
			}}
		>
			<ActivityIndicator color={STATIC_COLORS.white} size={32} />
		</View>
	)
}
