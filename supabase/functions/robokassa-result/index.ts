import { crypto } from 'https://deno.land/std@0.168.0/crypto/mod.ts'
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const ROBOKASSA_PASSWORD_2 = Deno.env.get('ROBOKASSA_PASSWORD_2')!

async function md5(message: string): Promise<string> {
	const data = new TextEncoder().encode(message)
	const hashBuffer = await crypto.subtle.digest('MD5', data)
	const hashArray = Array.from(new Uint8Array(hashBuffer))
	return hashArray.map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

serve(async (request) => {
	try {
		const formData = await request.formData()

		const outSum = String(formData.get('OutSum') ?? '')
		const invoiceId = String(formData.get('InvId') ?? '')
		const signatureValue = String(
			formData.get('SignatureValue') ?? ''
		).toUpperCase()
		const shpPaymentId = String(formData.get('Shp_payment_id') ?? '')
		const shpProductId = String(formData.get('Shp_product_id') ?? '')
		const shpUserId = String(formData.get('Shp_user_id') ?? '')

		// Signature: OutSum:InvId:Password#2:Shp_payment_id=...:Shp_product_id=...:Shp_user_id=...
		const signatureString = [
			outSum,
			invoiceId,
			ROBOKASSA_PASSWORD_2,
			`Shp_payment_id=${shpPaymentId}`,
			`Shp_product_id=${shpProductId}`,
			`Shp_user_id=${shpUserId}`
		].join(':')

		const expectedSignature = (await md5(signatureString)).toUpperCase()

		if (signatureValue !== expectedSignature) {
			console.error('Invalid signature', { signatureValue, expectedSignature })
			return new Response('bad signature', { status: 400 })
		}

		if (!shpPaymentId || !shpProductId || !shpUserId) {
			return new Response('bad params', { status: 400 })
		}

		const supabaseAdmin = createClient(
			Deno.env.get('SUPABASE_URL')!,
			Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
		)

		const { data: product, error: productError } = await supabaseAdmin
			.from('products')
			.select('*')
			.eq('id', shpProductId)
			.maybeSingle()

		if (productError || !product) {
			console.error('Product not found', shpProductId)
			return new Response('product not found', { status: 400 })
		}

		const { data: payment, error: paymentError } = await supabaseAdmin
			.from('payments')
			.select('*')
			.eq('id', shpPaymentId)
			.eq('provider', 'robokassa')
			.maybeSingle()

		if (paymentError || !payment) {
			console.error('Payment not found', shpPaymentId)
			return new Response('payment not found', { status: 400 })
		}

		// Idempotency: already completed
		if (payment.status === 'completed') {
			return new Response(`OK${invoiceId}`, {
				headers: { 'Content-Type': 'text/plain' }
			})
		}

		const now = new Date()

		// Mark payment completed
		await supabaseAdmin
			.from('payments')
			.update({
				status: 'completed',
				external_id: invoiceId,
				paid_at: now.toISOString(),
				provider_data: {
					...((payment.provider_data as Record<string, unknown>) ?? {}),
					out_sum: outSum,
					inv_id: invoiceId
				}
			})
			.eq('id', payment.id)

		// Load current subscription
		const { data: existingSubscription } = await supabaseAdmin
			.from('subscriptions')
			.select('*')
			.eq('user_id', shpUserId)
			.eq('product_group', product.product_group)
			.maybeSingle()

		let expiresAt: Date
		if (
			existingSubscription &&
			existingSubscription.status === 'active' &&
			existingSubscription.expires_at &&
			new Date(existingSubscription.expires_at) > now
		) {
			expiresAt = new Date(existingSubscription.expires_at)
			expiresAt.setUTCDate(expiresAt.getUTCDate() + product.duration_days)
		} else {
			expiresAt = new Date(now)
			expiresAt.setUTCDate(expiresAt.getUTCDate() + product.duration_days)
		}

		const existingProviderData =
			(existingSubscription?.provider_data as Record<string, unknown>) ?? {}

		const isFirstPayment = !existingProviderData.parent_invoice_id

		await supabaseAdmin.from('subscriptions').upsert(
			{
				user_id: shpUserId,
				product_group: product.product_group,
				product_id: product.id,
				status: 'active',
				started_at: existingSubscription?.started_at ?? now.toISOString(),
				expires_at: expiresAt.toISOString(),
				cancelled_at: null,
				auto_renew: true,
				provider: 'robokassa',
				provider_data: {
					...existingProviderData,
					parent_invoice_id: isFirstPayment
						? invoiceId
						: existingProviderData.parent_invoice_id,
					last_invoice_id: invoiceId
				}
			},
			{ onConflict: 'user_id,product_group' }
		)

		return new Response(`OK${invoiceId}`, {
			headers: { 'Content-Type': 'text/plain' }
		})
	} catch (error) {
		console.error(error)
		return new Response('error', { status: 500 })
	}
})
