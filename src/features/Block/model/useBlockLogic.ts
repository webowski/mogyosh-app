import { useCallback, useEffect, useRef, useState } from 'react'
import { Platform } from 'react-native'
import type { EnrichedMarkdownTextInputInstance } from 'react-native-enriched-markdown'
import { KeyboardController } from 'react-native-keyboard-controller'
import {
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from 'react-native-reanimated'

import { isBlockCompleted } from '@/features/BlockState/model/blockState.utils'
import type {
	BlockInputRefsMap,
	BlockProps,
	BlockType
} from '@/shared/domain/block'
import { useCalendarStore } from '@/shared/model/calendar.store'
import { useEditorToolbarStore } from '@/shared/model/editorToolbar.store'
import { STYLE_VARS } from '@/shared/styles/common'
import { useCreateBlock } from './useCreateBlock'
import { useUpdateBlock } from './useUpdateBlock'
import { useUpdateBlockPersistentState } from './useUpdateBlockPersistentState'
import { useUpdateBlockState } from './useUpdateBlockState'

type UseBlockLogicParams = BlockProps & {
	inputRefs?: BlockInputRefsMap
	blockType: BlockType
}

function focusInputElement(
	ref: EnrichedMarkdownTextInputInstance | HTMLDivElement
) {
	if (Platform.OS === 'web') {
		const element = ref as HTMLDivElement
		element.focus()
		const range = document.createRange()
		const selection = window.getSelection()
		range.selectNodeContents(element)
		range.collapse(false)
		selection?.removeAllRanges()
		selection?.addRange(range)
	} else {
		;(ref as EnrichedMarkdownTextInputInstance).focus()
	}
}

export function useBlockLogic({
	data,
	onCheckToggle,
	inputRefs,
	onAddAfter,
	pendingFocusId,
	blockType
}: UseBlockLogicParams) {
	const updateBlock = useUpdateBlock()
	const createBlock = useCreateBlock()

	const setFocusedBlockId = useEditorToolbarStore(
		(state) => state.setFocusedBlockId
	)

	const pendingCaretToEnd = useEditorToolbarStore(
		(state) => state.pendingCaretToEnd
	)

	const getOrCreateRef = () => {
		if (!inputRefs) return { current: null }
		if (!inputRefs.has(data.id)) {
			inputRefs.set(data.id, { current: null })
		}
		return inputRefs.get(data.id)!
	}

	const inputRef = getOrCreateRef()
	const updateDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const latestTextRef = useRef(data.text_content)

	const handleChangeText = useCallback(
		(value: string) => {
			latestTextRef.current = value
			if (updateDebounceRef.current) clearTimeout(updateDebounceRef.current)
			updateDebounceRef.current = setTimeout(() => {
				updateBlock.mutate({
					id: data.id,
					taskId: data.task_id,
					patch: { text_content: value }
				})
			}, 500)
		},
		// eslint-disable-next-line
		[data.id]
	)

	const selectedDate = useCalendarStore((store) => store.selectedDate)
	const updateBlockState = useUpdateBlockState()
	const updateBlockPersistentState = useUpdateBlockPersistentState()

	const isJournaled = data.settings?.journaled ?? false

	const [checked, setChecked] = useState(isBlockCompleted(data, selectedDate))

	useEffect(
		() => {
			const nextChecked = isBlockCompleted(data, selectedDate)
			// console.log('[DEBUG resync effect]', {
			// 	blockId: data.id,
			// 	nextChecked,
			// 	statesRef: data.states,
			// 	time: Date.now()
			// })
			setChecked(nextChecked)
		},
		// eslint-disable-next-line
		[data.states, data.settings, selectedDate]
	)

	const animationProgress = useSharedValue(checked ? 1 : 0)
	useEffect(
		() => {
			animationProgress.value = withTiming(checked ? 1 : 0, { duration: 250 })
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[checked]
	)
	const checkedStyle = useAnimatedStyle(() => ({
		opacity: withTiming(checked ? STYLE_VARS.checkedOpacity : 1, {
			duration: STYLE_VARS.duration.md
		})
	}))

	const buildCheckboxStatePayload = (checked: boolean): unknown => {
		if (blockType === 'c') {
			return {
				value: data.settings?.value,
				count: data.settings?.count,
				completed: checked
			}
		}
		if (blockType === 't') {
			return { durationSeconds: (data.settings?.duration ?? 0) / 1000 }
		}
		return { completed: checked }
	}

	const writeCheckedState = useCallback(
		(newChecked: boolean) => {
			setChecked(newChecked)

			const shouldClearState =
				!newChecked && (blockType === 'c' || blockType === 't')

			if (isJournaled) {
				updateBlockState.mutate({
					blockId: data.id,
					blockType,
					taskId: data.task_id,
					date: selectedDate,
					state: shouldClearState ? null : buildCheckboxStatePayload(newChecked)
				})
			} else {
				updateBlockPersistentState.mutate({
					blockId: data.id,
					taskId: data.task_id,
					blockType,
					state: shouldClearState ? null : buildCheckboxStatePayload(newChecked)
				})
			}
		},
		// eslint-disable-next-line
		[
			isJournaled,
			selectedDate,
			data.id,
			data.task_id,
			data.settings?.value,
			data.settings?.count,
			data.settings?.duration,
			blockType
		]
	)

	const writeBlockState = useCallback(
		(state: unknown) => {
			if (isJournaled) {
				updateBlockState.mutate({
					blockId: data.id,
					blockType,
					taskId: data.task_id,
					date: selectedDate,
					state
				})
			} else {
				updateBlockPersistentState.mutate({
					blockId: data.id,
					taskId: data.task_id,
					blockType,
					state
				})
			}
		},
		// eslint-disable-next-line
		[isJournaled, selectedDate, data.id, data.task_id, blockType]
	)

	const handlePressCheckbox = useCallback(() => {
		const newChecked = !checked
		writeCheckedState(newChecked)
		onCheckToggle?.(newChecked)
	}, [checked, writeCheckedState, onCheckToggle])

	const handleTimerFinish = useCallback(() => {
		if (checked) return
		writeCheckedState(true)
		onCheckToggle?.(true)
	}, [checked, writeCheckedState, onCheckToggle])

	const handleTimerReset = useCallback(() => {
		if (!checked) return
		writeCheckedState(false)
		onCheckToggle?.(false)
	}, [checked, writeCheckedState, onCheckToggle])

	const handleFocus = () => {
		setFocusedBlockId(data.id)

		if (pendingCaretToEnd.current && Platform.OS !== 'web') {
			pendingCaretToEnd.current = false
			// Native focus resets the caret to the start, so move it to the end afterwards
			requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					const textLength = latestTextRef.current.length
					;(
						inputRef.current as EnrichedMarkdownTextInputInstance | null
					)?.setSelection(textLength, textLength)
				})
			})
		}

		// On Android, when the row is wrapped in a Pan gesture (drag-sort),
		// the first tap can end up giving the input native focus (cursor
		// blinks) without the soft keyboard actually showing — the second
		// tap is what used to open it. setFocusTo('current') is a no-op if
		// the keyboard is already visible, and forces it open otherwise.
		// Defer until after the current touch ends so the native caret
		// position from the tap is not overwritten.
		if (Platform.OS !== 'web') {
			requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					if (!KeyboardController.isVisible()) {
						// KeyboardController.setFocusTo('current')
					}
				})
			})
		}
	}

	const focusNewInput = () => {
		const ref = inputRef.current
		if (!ref) return
		focusInputElement(ref)
	}

	const handleAddAfter = (textAfterCursor = '') => {
		if (updateDebounceRef.current) {
			clearTimeout(updateDebounceRef.current)
			updateDebounceRef.current = null
		}

		// Persist text before caret immediately (already set via onChangeMarkdown)
		updateBlock.mutate({
			id: data.id,
			taskId: data.task_id,
			patch: { text_content: latestTextRef.current }
		})

		if (onAddAfter) {
			onAddAfter(textAfterCursor)
			return
		}

		createBlock.mutate({
			text_content: textAfterCursor,
			task_id: data.task_id,
			parent_id: data.parent_id ?? null,
			type: blockType,
			afterId: data.id
		})
		setTimeout(focusNewInput, 50)
	}

	useEffect(() => {
		if (pendingFocusId?.current !== data.id) return

		let isCancelled = false
		let attemptIndex = 0
		const maxAttempts = 8
		// The first attempt is delayed: focusing an input before its layout is ready makes the list jump to the top
		const retryDelaysMs = [50, 16, 32, 50, 80, 120, 200, 320]

		const tryFocus = () => {
			if (isCancelled) return
			if (pendingFocusId?.current !== data.id) return

			const currentRef = inputRef.current
			if (!currentRef) {
				scheduleNextAttempt()
				return
			}

			focusInputElement(currentRef)
			pendingFocusId.current = null
		}

		const scheduleNextAttempt = () => {
			if (isCancelled) return
			if (attemptIndex >= maxAttempts) {
				pendingFocusId.current = null
				pendingCaretToEnd.current = false
				return
			}

			const delayMs = retryDelaysMs[attemptIndex] ?? 50
			attemptIndex += 1

			if (delayMs === 0) {
				tryFocus()
				return
			}

			const timeoutId = setTimeout(tryFocus, delayMs)
			timeoutIds.push(timeoutId)
		}

		const timeoutIds: ReturnType<typeof setTimeout>[] = []
		scheduleNextAttempt()

		return () => {
			isCancelled = true
			timeoutIds.forEach((timeoutId) => clearTimeout(timeoutId))
		}
	}, [data.id, pendingFocusId, pendingCaretToEnd, inputRef])

	return {
		inputRef,
		checked,
		checkedStyle,
		writeBlockState,
		handleChangeText,
		handlePressCheckbox,
		handleTimerFinish,
		handleTimerReset,
		handleFocus,
		handleAddAfter
	}
}
