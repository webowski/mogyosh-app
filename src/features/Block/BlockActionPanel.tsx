import { TrueSheet } from '@lodev09/react-native-true-sheet'
import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import type { BlockType } from '@/shared/domain/block'
import { STYLE_VARS } from '@/shared/styles/common'
import { Button } from '@/shared/ui/Button'
import { BLOCK_TYPE_OPTIONS } from './blockTypeOptions'
import { useBlockActionPanelStore } from './model/blockActionPanel.store'
import { useBlockSettingsSheetStore } from './model/blockSettingsSheet.store'
import { useBlockActions } from './model/useBlockActions'

type PanelMode = 'actions' | 'change' | 'add'

export function BlockActionPanel() {
	const { theme } = useUnistyles()
	const { t } = useTranslation()

	const sheetRef = useRef<TrueSheet>(null)
	const [mode, setMode] = useState<PanelMode>('actions')

	const isOpen = useBlockActionPanelStore((state) => state.isOpen)
	const close = useBlockActionPanelStore((state) => state.close)
	const openBlockSettingsSheet = useBlockSettingsSheetStore(
		(state) => state.open
	)

	const {
		focusedBlock,
		canMoveUp,
		canMoveDown,
		undoStack,
		handleMoveUp,
		handleMoveDown,
		handleRemove,
		handleChangeBlockType,
		handleAddBlockWithType,
		handleUndo
	} = useBlockActions({ shouldRestoreFocus: false })

	useEffect(() => {
		if (isOpen) {
			sheetRef.current?.present()
		}
	}, [isOpen])

	const handleDismiss = () => {
		setMode('actions')
		close()
	}

	const dismissSheet = () => {
		sheetRef.current?.dismiss()
	}

	const handleSelectType = (type: BlockType) => {
		if (mode === 'change') handleChangeBlockType(type)
		if (mode === 'add') handleAddBlockWithType(type)
		dismissSheet()
	}

	const handlePressRemove = () => {
		handleRemove()
		dismissSheet()
	}

	return (
		<TrueSheet
			ref={sheetRef}
			detents={['auto']}
			cornerRadius={STYLE_VARS.radius_2xl}
			backgroundColor={theme.colors.surfaceDeep}
			grabberOptions={{ color: theme.colors.minor }}
			onDidDismiss={handleDismiss}
		>
			{mode === 'actions' ? (
				<View style={styles.Actions}>
					<Button variant='bare' onPress={() => setMode('add')}>
						<MaterialDesignIcons
							name='plus-thick'
							color={theme.colors.major}
							size={24}
						/>
					</Button>

					<Button
						variant='bare'
						onPress={() => setMode('change')}
						disabled={!focusedBlock}
					>
						<MaterialDesignIcons
							name='swap-horizontal-bold'
							color={theme.colors.major}
							size={24}
						/>
					</Button>

					<Button
						variant='bare'
						onPress={openBlockSettingsSheet}
						disabled={!focusedBlock}
					>
						<MaterialDesignIcons
							name='cog-box'
							color={theme.colors.major}
							size={24}
						/>
					</Button>

					<Button variant='bare' disabled={!canMoveUp} onPress={handleMoveUp}>
						<MaterialDesignIcons
							name='arrow-up-bold'
							color={theme.colors.major}
							size={24}
						/>
					</Button>

					<Button
						variant='bare'
						disabled={!canMoveDown}
						onPress={handleMoveDown}
					>
						<MaterialDesignIcons
							name='arrow-down-bold'
							color={theme.colors.major}
							size={24}
						/>
					</Button>

					<Button
						variant='bare'
						disabled={!focusedBlock}
						onPress={handlePressRemove}
					>
						<MaterialDesignIcons
							name='delete-forever'
							color={theme.colors.major}
							size={24}
						/>
					</Button>

					<Button
						variant='bare'
						disabled={undoStack.length === 0}
						onPress={handleUndo}
					>
						<MaterialDesignIcons
							name='arrow-u-left-top-bold'
							color={theme.colors.major}
							size={24}
						/>
					</Button>
				</View>
			) : (
				<View style={styles.Types}>
					{BLOCK_TYPE_OPTIONS.map((option) => (
						<Pressable
							key={option.type}
							style={[
								styles.Types__item,
								mode === 'change' &&
									option.type === focusedBlock?.type &&
									styles.Types__item_active
							]}
							onPress={() => handleSelectType(option.type)}
						>
							<MaterialDesignIcons
								name={option.icon}
								size={20}
								color={theme.colors.major}
							/>
							<Text style={styles.Types__label}>
								{t(`blockTypes.${option.label}`)}
							</Text>
						</Pressable>
					))}
				</View>
			)}
		</TrueSheet>
	)
}

const styles = StyleSheet.create((theme) => ({
	Actions: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8,
		paddingTop: 24,
		paddingBottom: 16,
		paddingHorizontal: STYLE_VARS.sidePadding
	},
	Types: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		paddingTop: 24,
		paddingBottom: 16,
		paddingHorizontal: STYLE_VARS.sidePadding
	},
	Types__item: {
		width: '50%',
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		paddingVertical: 8,
		paddingHorizontal: 10,
		borderRadius: STYLE_VARS.radius_md
	},
	Types__item_active: {
		backgroundColor: theme.colors.surface
	},
	Types__label: {
		flexShrink: 1,
		fontSize: 14,
		lineHeight: 14 * 1.4,
		fontWeight: '500',
		color: theme.colors.major
	}
}))
