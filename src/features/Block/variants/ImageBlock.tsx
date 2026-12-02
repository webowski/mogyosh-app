import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { Image } from 'expo-image'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, TextInput, View } from 'react-native'
import { useUnistyles } from 'react-native-unistyles'

import type { BlockInputRefsMap, BlockProps } from '@/shared/domain/block'
import Checkbox from '@/shared/ui/Checkbox'
import { useBlockLogic } from '../model/useBlockLogic'
import { useUpdateBlock } from '../model/useUpdateBlock'
import { blockStyles } from '../style'

type ImageBlockProps = BlockProps & {
	inputRefs?: BlockInputRefsMap
}

function isValidImageUrl(value: string): boolean {
	const trimmedValue = value.trim()
	if (!trimmedValue) return false
	return (
		trimmedValue.startsWith('http://') ||
		trimmedValue.startsWith('https://') ||
		trimmedValue.startsWith('file://') ||
		trimmedValue.startsWith('data:')
	)
}

export default function ImageBlock({
	data,
	onCheckToggle,
	inputRefs,
	onAddAfter,
	onRemove,
	pendingFocusId
}: ImageBlockProps) {
	const { t } = useTranslation()
	const { theme } = useUnistyles()
	const updateBlock = useUpdateBlock()

	const { checked, handlePressCheckbox, handleFocus } = useBlockLogic({
		data,
		onCheckToggle,
		inputRefs,
		onAddAfter,
		pendingFocusId,
		blockType: 'img'
	})

	const imageUrl = data.text_content?.trim() ?? ''
	const hasImage = isValidImageUrl(imageUrl)

	const [isEditingUrl, setIsEditingUrl] = useState(!hasImage)
	const [draftUrl, setDraftUrl] = useState(imageUrl)

	const handleSaveUrl = useCallback(() => {
		const nextUrl = draftUrl.trim()
		updateBlock.mutate({
			id: data.id,
			taskId: data.task_id,
			patch: { text_content: nextUrl }
		})
		setIsEditingUrl(!isValidImageUrl(nextUrl))
	}, [data.id, data.task_id, draftUrl, updateBlock])

	const handleOpenUrlEditor = useCallback(() => {
		setDraftUrl(imageUrl)
		setIsEditingUrl(true)
		handleFocus()
	}, [handleFocus, imageUrl])

	return (
		<View style={blockStyles.Image}>
			{isEditingUrl ? (
				<View style={blockStyles.Image__editor}>
					<MaterialDesignIcons
						name='image-outline'
						size={22}
						color={theme.colors.mutedText}
					/>
					<TextInput
						style={blockStyles.Image__urlInput}
						value={draftUrl}
						onChangeText={setDraftUrl}
						placeholder={t('block.Image URL placeholder')}
						placeholderTextColor={theme.colors.mutedText}
						autoCapitalize='none'
						autoCorrect={false}
						keyboardType='url'
						returnKeyType='done'
						onSubmitEditing={handleSaveUrl}
						onBlur={handleSaveUrl}
						onFocus={handleFocus}
					/>
				</View>
			) : (
				<Pressable
					style={blockStyles.Image__preview}
					onPress={handleOpenUrlEditor}
					onLongPress={handleOpenUrlEditor}
				>
					<Image
						source={{ uri: imageUrl }}
						style={blockStyles.Image__media}
						contentFit='cover'
						transition={200}
					/>
				</Pressable>
			)}

			{data.settings?.checkable && (
				<Checkbox
					style={blockStyles.Block__checkbox}
					checked={checked}
					onPress={handlePressCheckbox}
				/>
			)}
		</View>
	)
}
