import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import type { ComponentProps } from 'react'
import { Pressable, Text, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { STYLE_VARS } from '@/shared/styles/common'
import { useNavStore } from './model/navStore'

type IconName = ComponentProps<typeof MaterialDesignIcons>['name']

// Icons for each SwipeSwitch route
const ROUTE_ICONS: Record<string, IconName> = {
	allTasks: 'format-list-checkbox',
	index: 'calendar-today',
	task: 'text-box-outline',
	scheme: 'sitemap-outline',
	calendar: 'calendar-month-outline',
	progress: 'chart-line'
}

type SwipeSwitchGridMenuProps = {
	onSelect: (routeName: string) => void
}

export default function SwipeSwitchGridMenu({
	onSelect
}: SwipeSwitchGridMenuProps) {
	const { theme } = useUnistyles()
	const swipeSwitchItems = useNavStore((state) => state.swipeSwitchItems)

	return (
		<View style={styles.GridMenu}>
			{swipeSwitchItems.map((row, rowIndex) => (
				<View key={rowIndex} style={styles.GridMenu__row}>
					{row.map((item) => {
						const routeName = Object.keys(item)[0]
						const iconName = ROUTE_ICONS[routeName]

						return (
							<Pressable
								key={routeName}
								style={styles.GridMenu__item}
								onPress={() => onSelect(routeName)}
							>
								{iconName ? (
									<MaterialDesignIcons
										name={iconName}
										size={22}
										color={theme.colors.mutedTextStrong}
									/>
								) : null}
								<Text style={styles.GridMenu__label} numberOfLines={1}>
									{item[routeName]}
								</Text>
							</Pressable>
						)
					})}
				</View>
			))}
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	GridMenu: {
		marginTop: 'auto',
		gap: 4
	},
	GridMenu__row: {
		flexDirection: 'row',
		gap: 4
	},
	GridMenu__item: {
		paddingVertical: 5,
		paddingStart: 6,
		paddingEnd: 4,
		flex: 1,
		flexBasis: 0,
		minWidth: 0,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'flex-start',
		gap: 7,
		borderRadius: STYLE_VARS.radius_sm,
		borderCurve: 'continuous',
		backgroundColor: theme.colors.surfaceSubtler
	},
	GridMenu__label: {
		flexShrink: 1,
		fontSize: 14,
		fontWeight: '500',
		color: theme.colors.major
	}
}))
