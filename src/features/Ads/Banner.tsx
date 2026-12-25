import { useEffect, useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import { BannerAdSize, BannerView } from 'yandex-mobile-ads'

const AD_UNIT_ID = __DEV__
	? 'demo-banner-yandex'
	: process.env.EXPO_PUBLIC_YANDEX_BANNER_AD_UNIT_ID

export function Banner() {
	const { width } = useWindowDimensions()
	const [size, setSize] = useState<BannerAdSize | null>(null)

	useEffect(() => {
		let isActive = true
		const adWidth = Math.floor(width)

		// Используйте stickySize для закрепленного баннера внизу/верху экрана
		// или inlineSize(adWidth, 250) для баннера внутри ScrollView / FlatList
		BannerAdSize.stickySize(adWidth).then((bannerSize) => {
			if (isActive) setSize(bannerSize)
		})

		return () => {
			isActive = false
		}
	}, [width])

	if (!size || !AD_UNIT_ID) return null

	return (
		<View
			style={{ width: size.width, height: size.height, alignSelf: 'center' }}
		>
			<BannerView
				size={size}
				adRequest={{ adUnitId: AD_UNIT_ID }}
				onAdImpression={() => {
					// Сработает, когда баннер пробыл на экране > 2 сек и показ оплачен
				}}
				onAdFailedToLoad={(event) => {
					if (__DEV__) console.warn('Yandex Banner error:', event.nativeEvent)
				}}
			/>
		</View>
	)
}
