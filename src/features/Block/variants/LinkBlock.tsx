import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { Image } from 'expo-image'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Linking, Pressable, Text, TextInput, View } from 'react-native'
import { useUnistyles } from 'react-native-unistyles'

import type {
	BlockInputRefsMap,
	BlockProps,
	LinkViewMode
} from '@/shared/domain/block'
import { textStyles } from '@/shared/styles/text'
import Checkbox from '@/shared/ui/Checkbox'
import { useBlockLogic } from '../model/useBlockLogic'
import {
	getLinkHostname,
	normalizeLinkUrl,
	useLinkShortcut
} from '../model/useLinkShortcut'
import { useUpdateBlock } from '../model/useUpdateBlock'
import { blockStyles } from '../style'

type LinkBlockProps = BlockProps & {
	inputRefs?: BlockInputRefsMap
}

export default function LinkBlock({
	data,
	onCheckToggle,
	inputRefs,
	onAddAfter,
	pendingFocusId
}: LinkBlockProps) {
	const { t } = useTranslation()
	const { theme } = useUnistyles()
	const updateBlock = useUpdateBlock()

	const { checked, handlePressCheckbox, handleFocus } = useBlockLogic({
		data,
		onCheckToggle,
		inputRefs,
		onAddAfter,
		pendingFocusId,
		blockType: 'lnk'
	})

	const linkUrl = data.text_content?.trim() ?? ''
	const viewMode: LinkViewMode = data.settings?.linkViewMode ?? 'shortcut'

	const [isEditing, setIsEditing] = useState(!linkUrl)
	const [draftUrl, setDraftUrl] = useState(linkUrl)

	const { data: shortcut } = useLinkShortcut(linkUrl)
	const hostname = getLinkHostname(linkUrl)
	const faviconUrl =
		shortcut?.faviconUrl ??
		`https://www.google.com/s2/favicons?domain=${hostname}&sz=64`

	const handleSaveUrl = useCallback(() => {
		const normalizedUrl = normalizeLinkUrl(draftUrl)
		if (!normalizedUrl) return

		if (normalizedUrl !== linkUrl) {
			updateBlock.mutate({
				id: data.id,
				taskId: data.task_id,
				patch: { text_content: normalizedUrl }
			})
		}
		setDraftUrl(normalizedUrl)
		setIsEditing(false)
	}, [data.id, data.task_id, draftUrl, linkUrl, updateBlock])

	const handleChangeViewMode = useCallback(
		(nextViewMode: LinkViewMode) => {
			updateBlock.mutate({
				id: data.id,
				taskId: data.task_id,
				patch: { settings: { ...data.settings, linkViewMode: nextViewMode } }
			})
		},
		[data.id, data.settings, data.task_id, updateBlock]
	)

	const handleOpenLink = useCallback(() => {
		void Linking.openURL(linkUrl)
	}, [linkUrl])

	const handleOpenMenu = useCallback(() => {
		Alert.alert(t('block.Link menu'), undefined, [
			{
				text: t('block.Link view shortcut'),
				onPress: () => handleChangeViewMode('shortcut')
			},
			{
				text: t('block.Link view url'),
				onPress: () => handleChangeViewMode('url')
			},
			{
				text: t('block.Link edit'),
				onPress: () => {
					setDraftUrl(linkUrl)
					setIsEditing(true)
					handleFocus()
				}
			},
			{
				text: t('buttons.Cancel', { defaultValue: 'Cancel' }),
				style: 'cancel'
			}
		])
	}, [handleChangeViewMode, handleFocus, linkUrl, t])

	return (
		<View style={blockStyles.Link}>
			{isEditing ? (
				<View style={blockStyles.Link__editor}>
					<MaterialDesignIcons
						name='link-variant'
						size={22}
						color={theme.colors.mutedText}
					/>
					<TextInput
						style={blockStyles.Link__urlInput}
						value={draftUrl}
						onChangeText={setDraftUrl}
						placeholder={t('block.Link URL placeholder')}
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
			) : viewMode === 'shortcut' ? (
				<Pressable
					style={blockStyles.Link__card}
					onPress={handleOpenLink}
					onLongPress={handleOpenMenu}
				>
					<Text
						style={[
							blockStyles.Link__info,
							{ lineHeight: textStyles.p.lineHeight }
						]}
						numberOfLines={2}
					>
						<Image
							source={{ uri: faviconUrl }}
							style={blockStyles.Link__favicon}
							contentFit='contain'
						/>
						{'  '}
						<Text
							style={[blockStyles.Link__site, textStyles.p]}
							numberOfLines={1}
						>
							{shortcut?.siteName ?? hostname}
						</Text>
						{'  '}
						<Text
							style={[blockStyles.Link__title, textStyles.p]}
							numberOfLines={1}
						>
							{shortcut?.title ?? hostname}
						</Text>
					</Text>
				</Pressable>
			) : (
				<Text
					style={blockStyles.Link__url}
					numberOfLines={1}
					onPress={handleOpenLink}
					onLongPress={handleOpenMenu}
				>
					{linkUrl}
				</Text>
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
