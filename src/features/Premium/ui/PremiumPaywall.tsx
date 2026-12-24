import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { StyleSheet } from 'react-native-unistyles'
import type { SubscriptionPlan } from '../model/subscription.types'
import { PREMIUM_PLANS } from '../model/subscription.types'
import { useCreatePayment } from '../model/useCreatePayment'

type PremiumPaywallProps = {
	onClose?: () => void
}

export function PremiumPaywall({ onClose }: PremiumPaywallProps) {
	const createPaymentMutation = useCreatePayment()

	const handleSelectPlan = (plan: SubscriptionPlan) => {
		createPaymentMutation.mutate(plan)
	}

	return (
		<View style={styles.PremiumPaywall}>
			<Text style={styles.PremiumPaywall__title}>Premium</Text>
			<Text style={styles.PremiumPaywall__subtitle}>
				Отключи рекламу и поддержи развитие приложения
			</Text>

			{Object.values(PREMIUM_PLANS).map((planItem) => (
				<Pressable
					key={planItem.plan}
					style={styles.PremiumPaywall__planCard}
					onPress={() => handleSelectPlan(planItem.plan)}
					disabled={createPaymentMutation.isPending}
				>
					<Text style={styles.PremiumPaywall__planLabel}>{planItem.label}</Text>
					<Text style={styles.PremiumPaywall__planPrice}>
						{planItem.description}
					</Text>
				</Pressable>
			))}

			{createPaymentMutation.isPending && (
				<ActivityIndicator style={styles.PremiumPaywall__loader} />
			)}

			{onClose && (
				<Pressable onPress={onClose} style={styles.PremiumPaywall__close}>
					<Text style={styles.PremiumPaywall__closeText}>Закрыть</Text>
				</Pressable>
			)}
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	PremiumPaywall: {
		padding: 24,
		gap: 16
	},
	PremiumPaywall__title: {
		fontSize: 24,
		fontWeight: '700',
		color: theme.colors.major
	},
	PremiumPaywall__subtitle: {
		fontSize: 16,
		color: theme.colors.minor,
		marginBottom: 8
	},
	PremiumPaywall__planCard: {
		padding: 16,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: theme.colors.border,
		backgroundColor: theme.colors.surface
	},
	PremiumPaywall__planLabel: {
		fontSize: 18,
		fontWeight: '600',
		color: theme.colors.major
	},
	PremiumPaywall__planPrice: {
		fontSize: 14,
		color: theme.colors.minor,
		marginTop: 4
	},
	PremiumPaywall__loader: {
		marginTop: 12
	},
	PremiumPaywall__close: {
		alignItems: 'center',
		paddingVertical: 12
	},
	PremiumPaywall__closeText: {
		color: theme.colors.minor,
		fontSize: 16
	}
}))
