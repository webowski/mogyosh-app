import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons'
import { Image } from 'expo-image'
import * as ImagePicker from 'expo-image-picker'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
	ActivityIndicator,
	Alert,
	Modal,
	Platform,
	Pressable,
	Text,
	TextInput,
	View
} from 'react-native'
import { useUnistyles } from 'react-native-unistyles'

import { useAuthStore } from '@/features/Auth/model/auth.store'
import type { BlockInputRefsMap, BlockProps } from '@/shared/domain/block'
import Checkbox from '@/shared/ui/Checkbox'
import ZoomableImage from '@/shared/ui/ZoomableImage'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { prepareBlockImage } from '../model/prepareBlockImage'
import { useBlockLogic } from '../model/useBlockLogic'
import { useUpdateBlock } from '../model/useUpdateBlock'
import { uploadBlockImage } from '../repository/blockImage.api'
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
	const session = useAuthStore((state) => state.session)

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
	const [isUploading, setIsUploading] = useState(false)
	const [isFullscreen, setIsFullscreen] = useState(false)

	const saveImageUrl = useCallback(
		(nextUrl: string) => {
			const trimmedUrl = nextUrl.trim()
			updateBlock.mutate({
				id: data.id,
				taskId: data.task_id,
				patch: { text_content: trimmedUrl }
			})
			setDraftUrl(trimmedUrl)
			setIsEditingUrl(!isValidImageUrl(trimmedUrl))
		},
		[data.id, data.task_id, updateBlock]
	)

	const handleSaveUrl = useCallback(() => {
		saveImageUrl(draftUrl)
	}, [draftUrl, saveImageUrl])

	const handleOpenUrlEditor = useCallback(() => {
		setDraftUrl(imageUrl)
		setIsEditingUrl(true)
		handleFocus()
	}, [handleFocus, imageUrl])

	const uploadPickedAsset = useCallback(
		async (asset: ImagePicker.ImagePickerAsset) => {
			const userId = session?.user?.id
			if (!userId) {
				Alert.alert(
					t('block.Image upload error'),
					t('block.Image auth required')
				)
				return
			}

			setIsUploading(true)
			try {
				const preparedImage = await prepareBlockImage({
					localUri: asset.uri,
					width: asset.width,
					height: asset.height,
					mimeType: asset.mimeType,
					fileName: asset.fileName,
					fileSize: asset.fileSize
				})

				const publicUrl = await uploadBlockImage({
					userId,
					blockId: data.id,
					localUri: preparedImage.uri,
					mimeType: preparedImage.mimeType,
					fileName: preparedImage.fileName
				})
				saveImageUrl(publicUrl)
			} catch (error) {
				console.warn('Image upload failed:', error)
				Alert.alert(
					t('block.Image upload error'),
					t('block.Image upload failed')
				)
			} finally {
				setIsUploading(false)
			}
		},
		[data.id, saveImageUrl, session?.user?.id, t]
	)

	const handlePickFromLibrary = useCallback(async () => {
		const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
		if (!permission.granted) {
			Alert.alert(
				t('block.Image permission title'),
				t('block.Image library permission denied')
			)
			return
		}

		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ['images'],
			allowsEditing: true,
			quality: 0.85,
			exif: false
		})

		if (result.canceled || !result.assets[0]) return
		await uploadPickedAsset(result.assets[0])
	}, [t, uploadPickedAsset])

	const handleTakePhoto = useCallback(async () => {
		if (Platform.OS === 'web') {
			await handlePickFromLibrary()
			return
		}

		const permission = await ImagePicker.requestCameraPermissionsAsync()
		if (!permission.granted) {
			Alert.alert(
				t('block.Image permission title'),
				t('block.Image camera permission denied')
			)
			return
		}

		const result = await ImagePicker.launchCameraAsync({
			mediaTypes: ['images'],
			allowsEditing: true,
			quality: 0.85,
			exif: false
		})

		if (result.canceled || !result.assets[0]) return
		await uploadPickedAsset(result.assets[0])
	}, [handlePickFromLibrary, t, uploadPickedAsset])

	const handleOpenSourceMenu = useCallback(() => {
		Alert.alert(
			t('block.Image add'),
			undefined,
			[
				{
					text: t('block.Image from library'),
					onPress: () => {
						void handlePickFromLibrary()
					}
				},
				// {
				// 	text: t('block.Image from camera'),
				// 	onPress: () => {
				// 		void handleTakePhoto()
				// 	}
				// },
				// {
				// 	text: t('block.Image from URL'),
				// 	onPress: handleOpenUrlEditor
				// },
				{
					text: t('buttons.Cancel', { defaultValue: 'Cancel' }),
					style: 'cancel'
				}
			],
			{ cancelable: true }
		)
		// }, [handleOpenUrlEditor, handlePickFromLibrary, handleTakePhoto, t])
	}, [handlePickFromLibrary, t])

	const handleOpenFullscreen = useCallback(() => {
		setIsFullscreen(true)
	}, [])

	const handleCloseFullscreen = useCallback(() => {
		setIsFullscreen(false)
	}, [])

	return (
		<View style={blockStyles.Image}>
			{isUploading ? (
				<View style={blockStyles.Image__editor}>
					<ActivityIndicator color={theme.colors.primary} />
					<Text style={blockStyles.Image__statusText}>
						{t('block.Image uploading')}
					</Text>
				</View>
			) : isEditingUrl ? (
				<View style={blockStyles.Image__editorColumn}>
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

					<View style={blockStyles.Image__actions}>
						<Pressable
							style={blockStyles.Image__actionButton}
							onPress={() => {
								void handlePickFromLibrary()
							}}
						>
							<MaterialDesignIcons
								name='image-multiple-outline'
								size={18}
								color={theme.colors.major}
							/>
							<Text style={blockStyles.Image__actionLabel}>
								{t('block.Image from library')}
							</Text>
						</Pressable>

						{Platform.OS !== 'web' && (
							<Pressable
								style={blockStyles.Image__actionButton}
								onPress={() => {
									void handleTakePhoto()
								}}
							>
								<MaterialDesignIcons
									name='camera-outline'
									size={18}
									color={theme.colors.major}
								/>
								<Text style={blockStyles.Image__actionLabel}>
									{t('block.Image from camera')}
								</Text>
							</Pressable>
						)}
					</View>
				</View>
			) : (
				<>
					<Pressable
						style={blockStyles.Image__preview}
						onPress={handleOpenFullscreen}
						onLongPress={handleOpenSourceMenu}
					>
						<Image
							source={{ uri: imageUrl }}
							style={blockStyles.Image__media}
							contentFit='cover'
							transition={200}
						/>
					</Pressable>

					<Modal
						visible={isFullscreen}
						transparent
						animationType='fade'
						statusBarTranslucent
						onRequestClose={handleCloseFullscreen}
					>
						<GestureHandlerRootView style={blockStyles.Image__fullscreen}>
							<ZoomableImage uri={imageUrl} onClose={handleCloseFullscreen} />
							<Pressable
								style={blockStyles.Image__fullscreenClose}
								onPress={handleCloseFullscreen}
								hitSlop={8}
							>
								<MaterialDesignIcons name='close' size={24} color='#fff' />
							</Pressable>
						</GestureHandlerRootView>
					</Modal>
				</>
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
