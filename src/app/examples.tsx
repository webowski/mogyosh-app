import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Text, View } from 'react-native'
import { useUnistyles } from 'react-native-unistyles'

import { ActionsPanel } from '@/features/ActionsPanel/ActionsPanel'
import {
	EXAMPLE_MOTIVATION,
	EXAMPLE_TASKS,
	TaskExampleItem,
	useCreateMotivationExample,
	useCreateTaskExample
} from '@/features/TaskExamples'
import { STYLE_VARS } from '@/shared/styles/common'
import { textStyles } from '@/shared/styles/text'
import { Button } from '@/shared/ui/Button'
import ScrollBox from '@/shared/ui/ScrollBox'

export default function ExamplesScreen() {
	const { theme } = useUnistyles()
	const { t } = useTranslation('content')

	const { createTaskExample, pendingExampleId } = useCreateTaskExample()
	const { createMotivationExample, isReady: isMotivationReady } =
		useCreateMotivationExample()

	return (
		<>
			<ScrollBox scrollIndent sidePadding={STYLE_VARS.sidePadding * 2}>
				<View style={{ marginTop: 18, marginBottom: 8 }}>
					<Text style={textStyles.heading1}>{t('help.Example tasks')}</Text>
				</View>

				<View>
					{EXAMPLE_TASKS.map((example) => (
						<TaskExampleItem
							key={example.id}
							example={example}
							isLoading={pendingExampleId === example.id}
							isDisabled={pendingExampleId !== null}
							onAdd={createTaskExample}
						/>
					))}
				</View>

				<View style={{ marginTop: 18, marginBottom: 8 }}>
					<Text style={textStyles.heading3}>
						{t('help.Example motivation')}
					</Text>
				</View>

				<TaskExampleItem
					example={EXAMPLE_MOTIVATION}
					isLoading={false}
					isDisabled={!isMotivationReady}
					buttonLabelKey='content:help.Add example'
					onAdd={createMotivationExample}
				/>
			</ScrollBox>

			<ActionsPanel>
				<Button
					round
					widthMode='equilateral'
					size='lg'
					onPress={() => router.back()}
				>
					<MaterialDesignIcons
						name='arrow-left'
						size={28}
						color={theme.colors.buttonText}
					/>
				</Button>
			</ActionsPanel>
		</>
	)
}
