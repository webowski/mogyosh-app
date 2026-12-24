import { useMutation, useQueryClient } from '@tanstack/react-query'

import { cancelSubscription } from './subscription.api'

export function useCancelSubscription() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: cancelSubscription,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['subscription'] })
		}
	})
}
