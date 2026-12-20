import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'

import { textStyles } from '@/shared/styles/text'
import { Button } from '@/shared/ui/Button'

type ExampleItemData = {
	id: string
	titleKey: string
	descriptionKey: string
}

type TaskExampleItemProps<TExample extends ExampleItemData> = {
	example: TExample
	isLoading: boolean
	isDisabled: boolean
	buttonLabelKey?: string
	onAdd: (example: TExample) => void
}

export function TaskExampleItem<TExample extends ExampleItemData>({
	example,
	isLoading,
	isDisabled,
	buttonLabelKey = 'content:help.Add example task',
	onAdd
}: TaskExampleItemProps<TExample>) {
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
				loading={isLoading}
				disabled={isDisabled}
				onPress={() => onAdd(example)}
			>
				{t(buttonLabelKey)}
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
