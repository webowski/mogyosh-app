import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
	Keyboard,
	ScrollView as NativeScrollView,
	Platform,
	Pressable,
	Text,
	TextInput,
	TextInputInstance,
	useWindowDimensions,
	View
} from 'react-native'
import { EnrichedMarkdownTextInputInstance } from 'react-native-enriched-markdown'
import { ScrollView } from 'react-native-gesture-handler'
import {
	KeyboardToolbar,
	OverKeyboardView,
	useKeyboardState
} from 'react-native-keyboard-controller'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { BlockType } from '@/shared/domain/block'
import type { BlockId } from '@/shared/domain/ids'
import { useEditorToolbarStore } from '@/shared/model/editorToolbar.store'
import { STYLE_VARS } from '@/shared/styles/common'
import { Button } from '@/shared/ui/Button'
import { BLOCK_TYPE_OPTIONS } from './blockTypeOptions'
import { selectBlocks, useBlockStore } from './model/block.store'
import { useBlockSettingsSheetStore } from './model/blockSettingsSheet.store'
import { useBlockActions } from './model/useBlockActions'
import { useCreateBlock } from './model/useCreateBlock'

export default function EditorToolbar() {
	const { theme } = useUnistyles()
	const { t } = useTranslation()

	const activeItemId = useEditorToolbarStore((state) => state.activeItemId)

	const isCustomInputFocused = useEditorToolbarStore(
		(state) => state.isCustomInputFocused
	)

	const focusKeeperRef = useRef<TextInputInstance>(null)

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
	} = useBlockActions({
		holdFocus: () => focusKeeperRef.current?.focus()
	})

	const inputRefs = useEditorToolbarStore((state) => state.inputRefs)

	const blurBlock = (id: BlockId) => {
		const ref = inputRefs.get(id)?.current
		if (!ref) return
		if (Platform.OS === 'web') {
			;(ref as HTMLDivElement).blur()
		} else {
			;(ref as EnrichedMarkdownTextInputInstance).blur()
		}
	}

	const focusedBlockId = useEditorToolbarStore((state) => state.focusedBlockId)

	const handleHideKeyboard = () => {
		if (focusedBlockId) {
			blurBlock(focusedBlockId)
		}
		Keyboard.dismiss()
	}

	const pendingFocusId = useEditorToolbarStore((state) => state.pendingFocusId)
	const createBlock = useCreateBlock()

	const handleAddBlock = () => {
		const blocks = selectBlocks(activeItemId)(useBlockStore.getState())
		const lastBlock = blocks[blocks.length - 1] ?? null

		const optimisticId = `optimistic-${Date.now()}` as BlockId
		pendingFocusId.current = optimisticId

		createBlock.mutate({
			text_content: '',
			task_id: activeItemId,
			parent_id: null,
			type: 'ul',
			optimisticId,
			afterId: lastBlock?.id ?? null
		})
	}

	const insets = useSafeAreaInsets()

	const { height: keyboardHeight } = useKeyboardState()
	const { height: windowHeight } = useWindowDimensions()

	const typeMenuBottomOffset =
		STYLE_VARS.editorToolbarHeight + Math.max(keyboardHeight, insets.bottom)
	const typeMenuMaxHeight = 284

	const [blockTypeMenuMode, setBlockTypeMenuMode] = useState<
		'change' | 'add' | null
	>(null)
	const [isBlockTypeMenuOpen, setIsBlockTypeMenuOpen] = useState(false)

	const closeBlockTypeMenu = () => setIsBlockTypeMenuOpen(false)

	const openAddBlockMenu = () => {
		setBlockTypeMenuMode('add')
		setIsBlockTypeMenuOpen(true)
	}

	const openChangeBlockTypeMenu = () => {
		setBlockTypeMenuMode('change')
		setIsBlockTypeMenuOpen(true)
	}

	const openBlockSettingsSheet = useBlockSettingsSheetStore(
		(state) => state.open
	)

	const currentTypeOption =
		BLOCK_TYPE_OPTIONS.find((option) => option.type === focusedBlock?.type) ??
		null

	const handleSelectBlockType = (type: BlockType) => {
		if (blockTypeMenuMode === 'change') handleChangeBlockType(type)
		if (blockTypeMenuMode === 'add') handleAddBlockWithType(type)
	}

	return (
		<>
			<TextInput
				ref={focusKeeperRef}
				style={styles.FocusKeeper}
				multiline
				caretHidden
				accessible={false}
			/>
			<KeyboardToolbar enabled={!isCustomInputFocused}>
				<KeyboardToolbar.Background>
					<View
						style={{
							backgroundColor: theme.colors.surfaceClosest,
							position: 'absolute',
							top: 0,
							left: 0,
							bottom: 0,
							right: 0,
							boxShadow: theme.colors.shadeToolbar
						}}
					/>
				</KeyboardToolbar.Background>

				<KeyboardToolbar.Content
					style={
						{
							// padding: 8
						}
					}
				>
					<View style={styles.Toolbar}>
						<ScrollView
							horizontal
							style={styles.Toolbar__scroll}
							bounces={false}
							showsHorizontalScrollIndicator={false}
							keyboardShouldPersistTaps='always'
							contentContainerStyle={styles.Toolbar__scrollContent}
						>
							<Button
								variant='bare'
								onPress={openAddBlockMenu}
								preventFocusSteal
							>
								<MaterialDesignIcons
									name='plus-thick'
									color={theme.colors.major}
									size={24}
								/>
							</Button>

							<Button
								variant='bare'
								onPress={openChangeBlockTypeMenu}
								disabled={!focusedBlock}
								preventFocusSteal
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
								preventFocusSteal
							>
								<MaterialDesignIcons
									name='cog-box'
									color={theme.colors.major}
									size={24}
								/>
							</Button>

							<Button
								variant='bare'
								disabled={!canMoveUp}
								onPress={handleMoveUp}
								preventFocusSteal
							>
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
								preventFocusSteal
							>
								<MaterialDesignIcons
									name='arrow-down-bold'
									color={theme.colors.major}
									size={24}
								/>
							</Button>

							<Button variant='bare' onPress={handleRemove}>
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

							<Button variant='bare' onPress={() => {}}>
								B
							</Button>

							<Button variant='bare' onPress={() => {}}>
								I
							</Button>

							<Button variant='bare' onPress={() => {}}>
								<MaterialDesignIcons
									name='link'
									color={theme.colors.major}
									size={24}
								/>
							</Button>
						</ScrollView>

						<View style={styles.Toolbar__fixedBox}>
							<Button
								variant='bare'
								onPress={handleHideKeyboard}
								preventFocusSteal
							>
								<MaterialDesignIcons
									name='keyboard-close'
									color={theme.colors.major}
									size={24}
								/>
							</Button>
						</View>
					</View>
				</KeyboardToolbar.Content>
			</KeyboardToolbar>

			<OverKeyboardView visible={isBlockTypeMenuOpen}>
				<Pressable
					style={styles.TypeMenu__backdrop}
					onPress={closeBlockTypeMenu}
				/>
				<Animated.View
					style={[
						styles.TypeMenu,
						{
							bottom: typeMenuBottomOffset,
							maxHeight: typeMenuMaxHeight
						}
					]}
				>
					<NativeScrollView keyboardShouldPersistTaps='always'>
						{BLOCK_TYPE_OPTIONS.map((option) => (
							<Pressable
								key={option.type}
								style={[
									styles.TypeMenu__row,
									option.type === focusedBlock?.type &&
										styles.TypeMenu_row_active
								]}
								onPress={() => {
									handleSelectBlockType(option.type)
									closeBlockTypeMenu()
								}}
							>
								<MaterialDesignIcons
									name={option.icon}
									size={20}
									color={theme.colors.major}
								/>
								<Text style={styles.TypeMenu__label}>
									{t(`blockTypes.${option.label}`)}
								</Text>
							</Pressable>
						))}
					</NativeScrollView>
				</Animated.View>
			</OverKeyboardView>
		</>
	)
}

const styles = StyleSheet.create((theme, rt) => ({
	Toolbar: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 8
		// paddingRight: STYLE_VARS.sidePadding
	},
	Toolbar__scroll: {
		flex: 1
	},
	Toolbar__scrollContent: {
		paddingLeft: STYLE_VARS.sidePadding,
		paddingRight: 8,
		flexDirection: 'row',
		gap: 8,
		alignItems: 'center'
	},

	Toolbar__set: {
		paddingVertical: 8,
		paddingHorizontal: STYLE_VARS.sidePadding,
		flexDirection: 'row',
		gap: 8
	},

	TypeMenu__backdrop: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0
	},

	Toolbar__fixedBox: {
		borderLeftWidth: 1,
		borderColor: theme.colors.borderSubtle
	},

	TypeMenu: {
		position: 'absolute',
		left: STYLE_VARS.sidePadding,
		backgroundColor: theme.colors.surface,
		borderRadius: STYLE_VARS.radius_md,
		borderWidth: 1,
		borderColor: theme.colors.borderSubtlest,
		boxShadow: theme.colors.shadeActionSheet,
		paddingVertical: 4,
		minWidth: 180
	},
	TypeMenu__row: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		paddingVertical: 8,
		paddingHorizontal: 14
	},
	TypeMenu_row_active: {
		backgroundColor: theme.colors.surfaceDeep
	},
	TypeMenu__label: {
		fontSize: 14,
		lineHeight: 14 * 1.4,
		fontWeight: '500',
		color: theme.colors.major
	},

	FocusKeeper: {
		position: 'absolute',
		width: 1,
		height: 1,
		opacity: 0
	}
}))
