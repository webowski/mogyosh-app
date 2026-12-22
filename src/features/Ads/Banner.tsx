import { useEffect, useState } from 'react'
import { useWindowDimensions } from 'react-native'
import { BannerAdSize, BannerView } from 'yandex-mobile-ads'

const AD_UNIT_ID = __DEV__
	? 'demo-banner-yandex'
	: process.env.EXPO_PUBLIC_YANDEX_BANNER_AD_UNIT_ID

export function Banner() {
	const { width } = useWindowDimensions()
	const [size, setSize] = useState<BannerAdSize | null>(null)

	useEffect(() => {
		let isActive = true

		BannerAdSize.stickySize(Math.floor(width)).then((bannerSize) => {
			if (isActive) setSize(bannerSize)
		})

		return () => {
			isActive = false
		}
	}, [width])

	if (!size || !AD_UNIT_ID) return null

	return <BannerView size={size} adRequest={{ adUnitId: AD_UNIT_ID }} />
}
