import { useMutation, useQueryClient } from '@tanstack/react-query'
import * as WebBrowser from 'expo-web-browser'

import { createPayment } from './subscription.api'
import type { SubscriptionPlan } from './subscription.types'

export function useCreatePayment() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: async (plan: SubscriptionPlan) => {
			const { paymentUrl } = await createPayment(plan)

			const result = await WebBrowser.openAuthSessionAsync(
				paymentUrl,
				// deep link success URL — настрой в app.json / scheme
				'mogyosh://premium/success'
			)

			// After browser closes — refresh subscription status
			await queryClient.invalidateQueries({ queryKey: ['subscription'] })

			return result
		}
	})
}
