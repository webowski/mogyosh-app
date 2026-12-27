import type { NativeStackHeaderProps } from 'expo-router'
import { BottomTabHeaderProps } from 'expo-router/js-tabs'
import { Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { commonStyles, STYLE_VARS } from '@/shared/styles/common'

type HeaderProps = BottomTabHeaderProps | NativeStackHeaderProps

export default function Header({ options, navigation, route }: HeaderProps) {
	const insets = useSafeAreaInsets()

	return (
		<View
			style={[
				commonStyles.Header,
				{
					paddingTop: insets.top + STYLE_VARS.insetPlus
				}
			]}
		>
			<Text style={[commonStyles.headerTitle, { textAlign: 'center' }]}>
				{options.title ?? route.name}
			</Text>
		</View>
	)
}
