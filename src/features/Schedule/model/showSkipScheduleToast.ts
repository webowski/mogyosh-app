import { toast } from 'sonner-native'

type ShowSkipScheduleToastParams = {
	taskId: string
	dateString: string
	title: string
	labels: {
		skippedTitle: string
		skippedDescription: string
		undoSkip: string
	}
	removeException: (params: { taskId: string; dateString: string }) => void
}

export const showSkipScheduleToast = ({
	taskId,
	dateString,
	labels,
	removeException
}: ShowSkipScheduleToastParams) => {
	toast(labels.skippedTitle, {
		description: labels.skippedDescription,
		duration: 5000,
		action: {
			label: labels.undoSkip,
			onClick: () => {
				removeException({ taskId, dateString })
			}
		}
	})
}
