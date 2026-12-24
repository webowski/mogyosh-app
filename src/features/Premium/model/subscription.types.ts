export type SubscriptionPlan = 'monthly' | 'yearly'

export type SubscriptionStatus =
	| 'inactive'
	| 'active'
	| 'cancelled'
	| 'expired'
	| 'past_due'

export type Subscription = {
	id: string
	user_id: string
	status: SubscriptionStatus
	plan: SubscriptionPlan
	amount: number
	currency: string
	started_at: string | null
	expires_at: string | null
	cancelled_at: string | null
	parent_invoice_id: string | null
	last_invoice_id: string | null
	last_payment_at: string | null
	created_at: string
	updated_at: string
}

export const PREMIUM_PLANS = {
	monthly: {
		plan: 'monthly' as const,
		amount: 249,
		label: '1 месяц',
		description: '249 ₽ / месяц'
	},
	yearly: {
		plan: 'yearly' as const,
		amount: 149,
		label: '1 год',
		description: '149 ₽ / год'
	}
} as const
