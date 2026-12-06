import type { Ref } from 'react'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Platform, Pressable } from 'react-native'
import type { EnrichedMarkdownTextInputInstance } from 'react-native-enriched-markdown'
import { StyleSheet } from 'react-native-unistyles'

import { useEditorToolbarStore } from '@/shared/model/editorToolbar.store'
import { MarkdownInput } from '@/shared/ui/MarkdownInput'
import { blockStyles } from './style'

export interface BlockDraftAddHandle {
	startEditing: () => void
}

interface BlockDraftAddProps {
	ref?: Ref<BlockDraftAddHandle>
	onAddBlock: (initialText: string) => void
}

export default function BlockDraftAdd({ ref, onAddBlock }: BlockDraftAddProps) {
	const [isEditing, setIsEditing] = useState(false)
	const draftInputRef = useRef<
		EnrichedMarkdownTextInputInstance | HTMLDivElement
	>(null)
	const hasCreatedBlock = useRef(false)

	useEffect(() => {
		if (!isEditing) return

		// Double rAF to ensure the input is mounted before focusing
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				const ref = draftInputRef.current
				if (!ref) return
				if (Platform.OS === 'web') {
					;(ref as HTMLDivElement).focus()
				} else {
					;(ref as EnrichedMarkdownTextInputInstance).focus()
				}
			})
		})
	}, [isEditing])

	const handlePressEmptyArea = () => {
		hasCreatedBlock.current = false
		setIsEditing(true)
	}

	useImperativeHandle(ref, () => ({
		startEditing: handlePressEmptyArea
	}))

	const clearDraftInput = () => {
		const ref = draftInputRef.current
		if (!ref) return
		if (Platform.OS === 'web') {
			;(ref as HTMLDivElement).innerText = ''
		} else {
			;(ref as EnrichedMarkdownTextInputInstance).setValue('')
		}
	}

	const handleChangeMarkdown = (markdown: string) => {
		if (markdown.length === 0 || hasCreatedBlock.current) return

		hasCreatedBlock.current = true
		useEditorToolbarStore.getState().pendingCaretToEnd.current = true
		onAddBlock(markdown)
		// Не скрываем draft здесь: оставляем инпут смонтированным,
		// пока pendingFocusId не перенесёт фокус на новый блок.
		// Иначе клавиатура закрывается при размонтировании.
		// setIsEditing(false)
		clearDraftInput()
	}

	const handleBlur = () => {
		// if (!hasCreatedBlock.current) setIsEditing(false)
		setIsEditing(false)
	}

	const handleBackspaceOnEmpty = () => {
		if (!hasCreatedBlock.current) setIsEditing(false)
	}

	if (!isEditing) {
		return <Pressable style={styles.EmptyArea} onPress={handlePressEmptyArea} />
	}

	return (
		<MarkdownInput
			ref={draftInputRef}
			blockText=''
			onChangeMarkdown={handleChangeMarkdown}
			onBackspaceOnEmpty={handleBackspaceOnEmpty}
			onBlur={handleBlur}
			style={[blockStyles.Paragraph, blockStyles.text]}
		/>
	)
}

const styles = StyleSheet.create((theme) => ({
	EmptyArea: {
		minHeight: 30,
		paddingVertical: theme.spacing.xs
	}
}))
