import { useQuery } from '@tanstack/react-query'

import { useAuth } from '@/features/Auth/model/useAuth'
import { fetchSubscription, isPremiumActive } from './subscription.api'

export function useSubscription() {
	const { isAuthenticated } = useAuth()

	const query = useQuery({
		queryKey: ['subscription'],
		queryFn: fetchSubscription,
		enabled: isAuthenticated,
		staleTime: 60_000
	})

	const isPremium = isPremiumActive(query.data)

	return {
		subscription: query.data ?? null,
		isPremium,
		isLoading: query.isLoading,
		refetch: query.refetch
	}
}
