import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { useNetworkState } from 'expo-network'
import { router, type Href } from 'expo-router'
import type { BottomTabBarProps } from 'expo-router/js-tabs'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import NavButton from './NavButton'
import SwipeSwitch from './SwipeSwitch'

import SVGIconBurger from '@/shared/images/icons/burger.svg'
import SVGIconPlus from '@/shared/images/icons/plus.svg'
import SVGIconTarget from '@/shared/images/icons/target.svg'

import { SwipeSwitchItems } from '@/features/Navigation/model/navTypes'
import { useTaskCreateStore } from '@/features/TaskCreate/model/taskCreate.store'
import {
	AllTasksActionSheetMenu,
	useTaskListViewStore
} from '@/features/TaskList'
import { useCalendarStore } from '@/shared/model/calendar.store'
import { STYLE_VARS } from '@/shared/styles/common'
import ActionSheet from './ActionSheet'
import { useNavStore } from './model/navStore'
import SwipeSwitchGridMenu from './SwipeSwitchGridMenu'

type NavPanelProps = BottomTabBarProps

// Helper function to format date as DD.MM.YY
function formatDate(date: Date): string {
	const day = String(date.getDate()).padStart(2, '0')
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const year = String(date.getFullYear()).slice(-2)
	return `${day}.${month}.${year}`
}

// Navigate via the global router: tab bar props have no navigation object
function navigateToRoute(routeName: string) {
	const path = routeName === 'index' ? '/' : `/${routeName}`
	router.navigate(path as Href)
}

export default function NavPanel({ state, descriptors }: NavPanelProps) {
	// const { buildHref } = useLinkBuilder()
	const insets = useSafeAreaInsets()
	const { theme } = useUnistyles()
	const { t } = useTranslation()

	const setIsDrawerShown = useNavStore((state) => state.setIsDrawerShown)
	const setIsActionSheetOpen = useNavStore(
		(state) => state.setIsActionSheetOpen
	)

	const networkState = useNetworkState()
	const isOffline =
		networkState.isConnected === false ||
		networkState.isInternetReachable === false

	// Get selected date and swipe switch items from store
	const selectedDate = useCalendarStore((state) => state.selectedDate)
	const swipeSwitchItems = useNavStore((state) => state.swipeSwitchItems)
	const actionSheetItem = useNavStore((state) => state.actionSheetItem)
	const setSwipeRoute = useNavStore((state) => state.setSwipeRoute)
	const openCreateTaskSheet = useTaskCreateStore((state) => state.open)
	const isSortMode = useTaskListViewStore((state) => state.isSortMode)
	const setSortMode = useTaskListViewStore((state) => state.setSortMode)

	// Track current route for transition effects - ensure correct initialization
	const currentRoute = state.routes[state.index]?.name || 'index'

	// Generate dynamic slide labels - show formatted date for today route
	const getSlideLabel = (
		row: number,
		col: number,
		defaultLabel: string
	): string => {
		// Check if this is the "Today" slide (row 0, col 1) and current route is "today"
		if (row === 0 && col === 1 && currentRoute === 'day') {
			return formatDate(selectedDate)
		}
		return defaultLabel
	}

	// Проверяет если currentRoute соответствует ЛЮБОЙ точке SwipeSwitch
	const isAnySwipeRouteActive = (
		routeName: string,
		items: SwipeSwitchItems
	): boolean => {
		for (const row of items) {
			for (const item of row) {
				if (Object.keys(item)[0] === routeName) {
					return true
				}
			}
		}
		return false
	}

	// Определяет для какого роута сейчас открыт ActionSheet
	const actionSheetRouteName = actionSheetItem
		? Object.keys(
				swipeSwitchItems[actionSheetItem.row]?.[actionSheetItem.col] ?? {}
			)[0]
		: null

	// Handle SwipeSwitch press for navigation
	const handleSwipeSwitchPress = (row: number, col: number) => {
		const routeItem = swipeSwitchItems[row]?.[col]
		if (routeItem) {
			const routeName = Object.keys(routeItem)[0]
			if (currentRoute !== routeName) {
				navigateToRoute(routeName)
			}
		}
	}

	// Handle SwipeSwitch position change (from swipe or programmatic)
	const handleSwipeSwitchChange = (row: number, col: number) => {
		const routeItem = swipeSwitchItems[row]?.[col]
		if (routeItem) {
			const routeName = Object.keys(routeItem)[0]
			if (currentRoute !== routeName) {
				navigateToRoute(routeName)
			}
		}
	}

	return (
		<View style={styles.NavPanelWrap}>
			<ActionSheet>
				{/* AllTasks */}
				{actionSheetRouteName === 'allTasks' ? (
					<AllTasksActionSheetMenu
						onSelect={() => {
							setIsActionSheetOpen(false)
							if (currentRoute !== 'allTasks') {
								navigateToRoute('allTasks')
							}
						}}
					/>
				) : undefined}

				{/* Today */}
				{actionSheetRouteName === 'index' ? (
					<View style={{ gap: 12 }}>
						<Pressable
							onPress={() => {
								setSortMode(!isSortMode)
								setIsActionSheetOpen(false)
							}}
							style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
						>
							<MaterialDesignIcons
								name={isSortMode ? 'check' : 'sort'}
								size={24}
								color={theme.colors.major}
							/>
							<Text style={styles.ActionItem}>
								{isSortMode ? 'Готово' : 'Сортировать'}
							</Text>
						</Pressable>
					</View>
				) : undefined}

				{/* Duplicate of SwipeSwitch screens */}
				<SwipeSwitchGridMenu
					onSelect={(routeName) => {
						setIsActionSheetOpen(false)
						setSwipeRoute(routeName)
						if (currentRoute !== routeName) {
							navigateToRoute(routeName)
						}
					}}
				/>
			</ActionSheet>
			<View
				style={[
					styles.NavPanel,
					{
						paddingBottom: insets.bottom > 0 ? insets.bottom : 24
					}
				]}
			>
				<NavButton
					onPress={() => {
						setIsActionSheetOpen(false)
						setIsDrawerShown(true)
					}}
					icon={<SVGIconBurger width={32} height={32} />}
				/>

				<NavButton
					isFocused={isCurrentRoute('motivation', state)}
					onPress={() => navigateToRoute('motivation')}
					icon={<SVGIconTarget width={36} height={36} />}
				/>

				<View style={styles.SwipeSwitchColumn}>
					<SwipeSwitch
						currentRoute={currentRoute}
						onIndexChange={handleSwipeSwitchChange}
						onPress={handleSwipeSwitchPress}
						isActive={isAnySwipeRouteActive(currentRoute, swipeSwitchItems)}
						getSlideLabel={getSlideLabel}
					/>
					<View style={styles.NavPanel__messages}>
						{isOffline && (
							<View style={styles.OfflineBadge}>
								<Text style={styles.OfflineBadge__text}>
									{t('system.Offline')}
								</Text>
							</View>
						)}
					</View>
				</View>

				<NavButton
					onPress={() => {
						setIsActionSheetOpen(false)
						openCreateTaskSheet()
					}}
					icon={<SVGIconPlus width={32} height={32} />}
				/>
				{/* <NavButton
					isFocused={isCurrentRoute('createTask', state)}
					onPress={() => {
						navigateToRoute('createTask')
						// setSwipeRoute('task')
					}}
					icon={<SVGIconPlus width={32} height={32} />}
				/> */}
			</View>
		</View>
	)
}

const styles = StyleSheet.create((theme, rt) => ({
	NavPanelWrap: {
		borderTopLeftRadius: STYLE_VARS.radius_3xl,
		borderTopRightRadius: STYLE_VARS.radius_3xl,
		borderCurve: 'continuous',
		boxShadow: theme.colors.shadeNavPanelWrap,
		marginTop: -1 * STYLE_VARS.radius_3xl
	},
	NavPanel: {
		height: 70,
		paddingHorizontal: 18,
		zIndex: 10,
		boxSizing: 'content-box',
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		backgroundColor: theme.colors.surfaceClosest,
		borderTopLeftRadius: STYLE_VARS.radius_3xl,
		borderTopRightRadius: STYLE_VARS.radius_3xl,
		borderCurve: 'continuous',
		boxShadow: theme.colors.shadeNavPanel
	},

	ActionItem: {
		fontWeight: '500',
		fontSize: 16,
		color: theme.colors.major
	},

	SwipeSwitchColumn: {
		alignItems: 'center',
		justifyContent: 'center',
		gap: 7,
		transform: [{ translateY: -5 }]
	},
	NavPanel__messages: {
		height: 16
		// position: 'absolute',
		// top: '100%',
		// left: 0,
		// right: 0
	},
	OfflineBadge: {
		// marginTop: 0
		// paddingHorizontal: 8,
		// paddingVertical: 2,
		// borderRadius: STYLE_VARS.radius_sm,
		// backgroundColor: theme.colors.dangerFill
	},
	OfflineBadge__text: {
		fontSize: 13,
		fontWeight: '600',
		// textTransform: 'uppercase',
		lineHeight: 15,
		// color: theme.colors.danger,
		color: theme.colors.mutedTextStrong,
		letterSpacing: 0.2
	}
}))

function isCurrentRoute(routeName: string, state: BottomTabBarProps['state']) {
	const currentRouteName = state.routes[state.index]?.name
	return currentRouteName === routeName
}
