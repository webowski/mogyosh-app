import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { useTranslation } from 'react-i18next'
import { Pressable, Text, TextInput, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import type { BlockEntity } from '@/shared/domain/block'
import { findUnitById, type UnitCategory } from '@/shared/domain/units'
import { STYLE_VARS } from '@/shared/styles/common'
import { Toggle } from '@/shared/ui/Toggle'
import { useCounterValueSheetStore } from './model/counterValueSheet.store'
import { useUnitSheetStore } from './model/unitSheet.store'

const VALUE_PICKER_MAX = 500
const COUNT_PICKER_MAX = 200

type BlockSettingsFormProps = {
	block: BlockEntity
	onChange: (
		patch: Partial<
			Pick<BlockEntity, 'checkable' | 'journaled' | 'in_stats' | 'settings'>
		>
	) => void
}

/**
 * Renders settings fields specific to the block's type.
 * Common flags (checkable, journaled, in_stats) live on BlockEntity;
 * type-specific fields stay in block.settings.
 */
export function BlockSettingsForm({ block, onChange }: BlockSettingsFormProps) {
	const { theme } = useUnistyles()
	const { t } = useTranslation()
	const settings = block.settings ?? {}

	const UNIT_CATEGORY_LABELS: Record<UnitCategory, string> = {
		weight: 'Вес',
		distance: 'Расстояние',
		volume: 'Объём',
		quantity: 'Количество'
	}
	const isValueSet = typeof settings.value === 'number'
	const isCountSet = typeof settings.count === 'number'

	const openCounterValueSheet = useCounterValueSheetStore((state) => state.open)
	const openUnitSheet = useUnitSheetStore((state) => state.open)

	const unitLabel = findUnitById(settings.units)
		? t(findUnitById(settings.units)!.labelKey)
		: t('units.selectPlaceholder')

	const handleOpenValuePicker = () => {
		if (!isValueSet) {
			onChange({ settings: { ...settings, value: 0 } })
		}
		openCounterValueSheet({
			blockId: block.id,
			taskId: block.task_id,
			field: 'value',
			title: findUnitById(settings.units)
				? t(findUnitById(settings.units)!.labelKey)
				: t('block.Current value'),
			maxValue: VALUE_PICKER_MAX
		})
	}

	const handleOpenCountPicker = () => {
		if (!isCountSet) {
			onChange({ settings: { ...settings, count: 0 } })
		}
		openCounterValueSheet({
			blockId: block.id,
			taskId: block.task_id,
			field: 'count',
			title: t('units.reps'),
			maxValue: COUNT_PICKER_MAX
		})
	}

	const handleOpenUnitSheet = () => {
		openUnitSheet({
			blockId: block.id,
			taskId: block.task_id
		})
	}

	return (
		<View style={styles.Form}>
			{block.type === 'c' && (
				<>
					<View style={styles.Form__row}>
						<Text style={styles.Form__labelText}>{t('block.Goal')}</Text>
						<TextInput
							style={styles.Form__input}
							keyboardType='numeric'
							defaultValue={String(settings.goal ?? 0)}
							onEndEditing={(event) =>
								onChange({
									settings: {
										...settings,
										goal: Number(event.nativeEvent.text || 0)
									}
								})
							}
						/>
					</View>

					<View style={styles.Form__row}>
						<Text style={styles.Form__labelText}>
							{t('block.Current value')}
						</Text>
						<View style={styles.Form__valueGroup}>
							<Pressable onPress={handleOpenValuePicker}>
								<Text style={styles.Form__input}>
									{isValueSet ? settings.value : '—'}
								</Text>
							</Pressable>
							{isValueSet && (
								<Pressable
									hitSlop={8}
									onPress={() =>
										onChange({
											settings: { ...settings, value: undefined }
										})
									}
								>
									<MaterialDesignIcons
										name='close-circle-outline'
										size={20}
										color={theme.colors.minor}
									/>
								</Pressable>
							)}
						</View>
					</View>

					<View style={styles.Form__row}>
						<Text style={styles.Form__labelText}>{t('form.units')}</Text>
						<Pressable onPress={handleOpenUnitSheet}>
							<Text style={styles.Form__input}>{unitLabel}</Text>
						</Pressable>
					</View>

					<View style={styles.Form__row}>
						<Text style={styles.Form__labelText}>{t('block.Repetitions')}</Text>
						<View style={styles.Form__valueGroup}>
							<Pressable onPress={handleOpenCountPicker}>
								<Text style={styles.Form__input}>
									{isCountSet ? settings.count : '—'}
								</Text>
							</Pressable>
							{isCountSet && (
								<Pressable
									hitSlop={8}
									onPress={() =>
										onChange({
											settings: { ...settings, count: undefined }
										})
									}
								>
									<MaterialDesignIcons
										name='close-circle-outline'
										size={20}
										color={theme.colors.minor}
									/>
								</Pressable>
							)}
						</View>
					</View>

					<View style={styles.Form__row}>
						<Text style={styles.Form__labelText}>
							{t('block.Repetitions goal')}
						</Text>
						<TextInput
							style={styles.Form__input}
							keyboardType='numeric'
							defaultValue={String(settings.countGoal ?? 0)}
							onEndEditing={(event) =>
								onChange({
									settings: {
										...settings,
										countGoal: Number(event.nativeEvent.text || 0)
									}
								})
							}
						/>
					</View>
				</>
			)}

			{(block.type === 't' || block.type === 'sw') && (
				<>
					<View style={styles.Form__row}>
						<Text style={styles.Form__labelText}>
							{t('block.Duration (sec)')}
						</Text>
						<TextInput
							style={styles.Form__input}
							keyboardType='numeric'
							defaultValue={String((settings.duration ?? 0) / 1000)}
							onEndEditing={(event) =>
								onChange({
									settings: {
										...settings,
										duration: Number(event.nativeEvent.text || 0) * 1000
									}
								})
							}
						/>
					</View>
				</>
			)}

			{block.type === 't' && (
				<View style={styles.Form__row}>
					<Text style={styles.Form__labelText}>{t('block.Mode')}</Text>
					<View style={styles.Form__modeToggle}>
						<Text
							style={[
								styles.Form__modeOption,
								settings.timerDirection !== 'decreasing' &&
									styles.Form__modeOption_active
							]}
							onPress={() =>
								onChange({
									settings: { ...settings, timerDirection: 'increasing' }
								})
							}
						>
							{t('block.Up')}
						</Text>
						<Text
							style={[
								styles.Form__modeOption,
								settings.timerDirection === 'decreasing' &&
									styles.Form__modeOption_active
							]}
							onPress={() =>
								onChange({
									settings: { ...settings, timerDirection: 'decreasing' }
								})
							}
						>
							{t('block.Down')}
						</Text>
					</View>
				</View>
			)}

			{block.type !== 'img' && (
				<>
					<View style={styles.Form__divider} />

					<View style={styles.Form__row}>
						<View style={styles.Form__rowLabel}>
							<MaterialDesignIcons
								name='checkbox-marked-outline'
								size={20}
								color={theme.colors.major}
							/>
							<Text style={styles.Form__labelText}>
								{t('block.Completable')}
							</Text>
						</View>
						<Toggle
							value={block.checkable}
							onChange={(checkable) => onChange({ checkable })}
						/>
					</View>

					{block.checkable && (
						<View style={styles.Form__row}>
							<View style={styles.Form__rowLabel}>
								<MaterialDesignIcons
									name='calendar-refresh-outline'
									size={20}
									color={theme.colors.major}
								/>
								<Text style={styles.Form__labelText}>
									{t('block.Journal by day')}
								</Text>
							</View>
							<Toggle
								value={block.journaled}
								onChange={(journaled) => onChange({ journaled })}
							/>
						</View>
					)}

					{(['h1', 'h2', 'h3', 'h4', 'h1e', 'h2e', 'h3e', 'h4e', 'p'].includes(
						block.type
					) ||
						block.journaled) && (
						<View style={styles.Form__row}>
							<View style={styles.Form__rowLabel}>
								<MaterialDesignIcons
									name='chart-line'
									size={20}
									color={theme.colors.major}
								/>
								<Text style={styles.Form__labelText}>
									{t('block.Show in stats')}
								</Text>
							</View>
							<Toggle
								value={block.in_stats}
								onChange={(in_stats) => onChange({ in_stats })}
							/>
						</View>
					)}
				</>
			)}
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	Form: {
		paddingHorizontal: STYLE_VARS.sidePadding,
		paddingTop: 8,
		paddingBottom: 24,
		gap: 4
	},
	Form__row: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingVertical: 12
	},
	Form__rowLabel: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10
	},
	Form__labelText: {
		fontSize: 15,
		fontWeight: '500',
		color: theme.colors.major
	},
	Form__input: {
		fontSize: 15,
		color: theme.colors.major,
		minWidth: 100,
		textAlign: 'right'
	},
	Form__valueGroup: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8
	},
	Form__modeToggle: {
		flexDirection: 'row',
		gap: 12
	},
	Form__modeOption: {
		fontSize: 14,
		color: theme.colors.minor
	},
	Form__modeOption_active: {
		color: theme.colors.primary,
		fontWeight: '600'
	},
	Form__divider: {
		marginBlock: 8,
		borderTopWidth: 1,
		borderColor: theme.colors.border
	}
}))
