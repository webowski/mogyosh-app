import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'
import { toast } from 'sonner-native'

const UNDO_DURATION_SECONDS = 5

function UndoCountdown() {
	const [secondsLeft, setSecondsLeft] = useState(UNDO_DURATION_SECONDS)

	useEffect(() => {
		const interval = setInterval(() => {
			setSecondsLeft((previousSeconds) => Math.max(previousSeconds - 1, 0))
		}, 1000)

		return () => clearInterval(interval)
	}, [])

	return (
		<View style={styles.UndoCountdown}>
			<Text style={styles.UndoCountdown__value}>{secondsLeft}</Text>
		</View>
	)
}

type UndoToastOptions = {
	title: string
	description?: string
	undoLabel: string
	onUndo: () => void
}

export function showUndoToast({
	title,
	description,
	undoLabel,
	onUndo
}: UndoToastOptions) {
	const toastId = toast(title, {
		description,
		duration: UNDO_DURATION_SECONDS * 1000,
		icon: <UndoCountdown />,
		action: {
			label: undoLabel,
			onClick: () => {
				onUndo()
				// The action button does not dismiss the toast by itself
				toast.dismiss(toastId)
			}
		}
	})
}

const styles = StyleSheet.create((theme) => ({
	UndoCountdown: {
		width: 28,
		height: 28,
		borderRadius: 14,
		borderWidth: 2,
		borderColor: theme.colors.mutedTextStrong,
		alignItems: 'center',
		justifyContent: 'center'
	},
	UndoCountdown__value: {
		color: theme.colors.major,
		fontSize: 13,
		fontWeight: '600' as const
	}
}))
