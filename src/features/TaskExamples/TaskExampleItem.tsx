import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { textStyles } from '@/shared/styles/text'
import { Button } from '@/shared/ui/Button'
import type { TaskExample } from './model/taskExamples'

type TaskExampleItemProps = {
	example: TaskExample
	isLoading: boolean
	isDisabled: boolean
	onAdd: (example: TaskExample) => void
}

export function TaskExampleItem({
	example,
	isLoading,
	isDisabled,
	onAdd
}: TaskExampleItemProps) {
	const { t } = useTranslation(['examples', 'content'])

	return (
		<View style={styles.TaskExampleItem}>
			<View style={styles.TaskExampleItem__body}>
				<Text style={textStyles.label}>{t(example.titleKey)}</Text>
				<Text style={styles.TaskExampleItem__description}>
					{t(example.descriptionKey)}
				</Text>
			</View>
			<Button
				size='sm'
				variant='secondary'
				loading={isLoading}
				disabled={isDisabled}
				onPress={() => onAdd(example)}
			>
				{t('content:help.Add example task')}
			</Button>
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	TaskExampleItem: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		justifyContent: 'space-between',
		gap: 12,
		paddingVertical: 12
	},
	TaskExampleItem__body: {
		flex: 1,
		gap: 2
	},
	TaskExampleItem__description: {
		fontSize: 14,
		color: theme.colors.mutedText
	}
}))
