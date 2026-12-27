import { TrueSheet } from '@lodev09/react-native-true-sheet'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TextInput, TextInputInstance, View } from 'react-native'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { STYLE_VARS } from '@/shared/styles/common'
import { formStyles } from '@/shared/styles/form'
import { Button } from '@/shared/ui/Button'
import { useRenameTaskSheetStore } from './model/renameTaskSheet.store'
import { useRenameTask } from './model/useRenameTask'

export function RenameTaskSheet() {
	const { theme } = useUnistyles()
	const { t } = useTranslation()
	const sheetRef = useRef<TrueSheet>(null)
	const inputRef = useRef<TextInputInstance>(null)
	const [title, setTitle] = useState('')

	const payload = useRenameTaskSheetStore((state) => state.payload)
	const close = useRenameTaskSheetStore((state) => state.close)
	const renameTask = useRenameTask()

	useEffect(() => {
		if (!payload) return

		setTitle(payload.title)
		sheetRef.current?.present()
	}, [payload])

	const handleSubmit = () => {
		const trimmedTitle = title.trim()
		if (!payload || !trimmedTitle) return

		if (trimmedTitle !== payload.title) {
			renameTask.mutate({ taskId: payload.taskId, title: trimmedTitle })
		}

		sheetRef.current?.dismiss()
	}

	return (
		<TrueSheet
			ref={sheetRef}
			detents={['auto']}
			cornerRadius={STYLE_VARS.radius_2xl}
			backgroundColor={theme.colors.surface}
			grabberOptions={{ color: theme.colors.mutedTextStrong }}
			onDidPresent={() => inputRef.current?.focus()}
			onDidDismiss={close}
		>
			<View style={styles.RenameTaskSheet}>
				<TextInput
					ref={inputRef}
					style={[formStyles.input, styles.RenameTaskSheet__input]}
					value={title}
					onChangeText={setTitle}
					onSubmitEditing={handleSubmit}
					returnKeyType='done'
				/>
				<View style={styles.RenameTaskSheet__buttons}>
					<Button
						variant='secondary'
						style={styles.RenameTaskSheet__button}
						onPress={() => sheetRef.current?.dismiss()}
					>
						{t('buttons.Cancel')}
					</Button>
					<Button
						style={styles.RenameTaskSheet__button}
						onPress={handleSubmit}
						disabled={!title.trim()}
					>
						{t('buttons.Apply')}
					</Button>
				</View>
			</View>
		</TrueSheet>
	)
}

const styles = StyleSheet.create((theme) => ({
	RenameTaskSheet: {
		padding: STYLE_VARS.sidePadding_xl,
		gap: theme.spacing.md
	},
	RenameTaskSheet__input: {
		backgroundColor: theme.colors.surfaceDeep
	},
	RenameTaskSheet__buttons: {
		flexDirection: 'row',
		gap: theme.spacing.sm
	},
	RenameTaskSheet__button: {
		flex: 1
	}
}))
