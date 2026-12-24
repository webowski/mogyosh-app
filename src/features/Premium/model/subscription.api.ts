import { supabaseClient } from '@/shared/api/supabaseClient'
import type { Subscription, SubscriptionPlan } from './subscription.types'

export async function fetchSubscription(): Promise<Subscription | null> {
	const { data, error } = await supabaseClient
		.from('subscriptions')
		.select('*')
		.maybeSingle()

	if (error) throw error
	return data
}

export async function createPayment(plan: SubscriptionPlan): Promise<{
	paymentUrl: string
	invoiceId: string
}> {
	const { data, error } = await supabaseClient.functions.invoke(
		'create-payment',
		{
			body: { plan }
		}
	)

	if (error) throw error
	if (!data?.paymentUrl) throw new Error('No payment URL returned')

	return data
}

export async function cancelSubscription(): Promise<void> {
	const { error } = await supabaseClient.functions.invoke('cancel-subscription')
	if (error) throw error
}

export function isPremiumActive(
	subscription: Subscription | null | undefined
): boolean {
	if (!subscription) return false
	if (subscription.status !== 'active' && subscription.status !== 'cancelled')
		return false
	if (!subscription.expires_at) return false
	return new Date(subscription.expires_at) > new Date()
}
