import { crypto } from 'https://deno.land/std@0.168.0/crypto/mod.ts'
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const ROBOKASSA_MERCHANT_LOGIN = Deno.env.get('ROBOKASSA_MERCHANT_LOGIN')!
const ROBOKASSA_PASSWORD_1 = Deno.env.get('ROBOKASSA_PASSWORD_1')!
const ROBOKASSA_IS_TEST = Deno.env.get('ROBOKASSA_IS_TEST') === 'true'

const corsHeaders = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Headers':
		'authorization, content-type, x-client-info, apikey'
}

async function md5(message: string): Promise<string> {
	const data = new TextEncoder().encode(message)
	const hashBuffer = await crypto.subtle.digest('MD5', data)
	const hashArray = Array.from(new Uint8Array(hashBuffer))
	return hashArray.map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

serve(async (request) => {
	if (request.method === 'OPTIONS') {
		return new Response(null, { headers: corsHeaders })
	}

	try {
		const authHeader = request.headers.get('Authorization')
		if (!authHeader) {
			return new Response(JSON.stringify({ error: 'Unauthorized' }), {
				status: 401,
				headers: { ...corsHeaders, 'Content-Type': 'application/json' }
			})
		}

		const supabase = createClient(
			Deno.env.get('SUPABASE_URL')!,
			Deno.env.get('SUPABASE_ANON_KEY')!,
			{ global: { headers: { Authorization: authHeader } } }
		)

		const {
			data: { user },
			error: userError
		} = await supabase.auth.getUser()

		if (userError || !user) {
			return new Response(JSON.stringify({ error: 'Unauthorized' }), {
				status: 401,
				headers: { ...corsHeaders, 'Content-Type': 'application/json' }
			})
		}

		const body = await request.json()
		const productId = body.productId as string

		if (!productId) {
			return new Response(JSON.stringify({ error: 'productId is required' }), {
				status: 400,
				headers: { ...corsHeaders, 'Content-Type': 'application/json' }
			})
		}

		const { data: product, error: productError } = await supabase
			.from('products')
			.select('*')
			.eq('id', productId)
			.eq('is_active', true)
			.maybeSingle()

		if (productError || !product) {
			return new Response(JSON.stringify({ error: 'Product not found' }), {
				status: 404,
				headers: { ...corsHeaders, 'Content-Type': 'application/json' }
			})
		}

		const supabaseAdmin = createClient(
			Deno.env.get('SUPABASE_URL')!,
			Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
		)

		// Ensure subscription row exists
		const { data: subscription, error: subscriptionError } = await supabaseAdmin
			.from('subscriptions')
			.upsert(
				{
					user_id: user.id,
					product_group: product.product_group,
					product_id: product.id,
					status: 'inactive',
					provider: 'robokassa'
				},
				{ onConflict: 'user_id,product_group' }
			)
			.select('*')
			.single()

		if (subscriptionError) {
			console.error('subscription upsert error', subscriptionError)
			return new Response(
				JSON.stringify({ error: 'Failed to prepare subscription' }),
				{
					status: 500,
					headers: { ...corsHeaders, 'Content-Type': 'application/json' }
				}
			)
		}

		const invoiceId = String(Date.now())
		const outSum = Number(product.price_amount).toFixed(2)

		// Create pending payment
		const { data: payment, error: paymentError } = await supabaseAdmin
			.from('payments')
			.insert({
				user_id: user.id,
				subscription_id: subscription.id,
				product_id: product.id,
				product_group: product.product_group,
				amount: product.price_amount,
				currency: product.price_currency,
				status: 'pending',
				provider: 'robokassa',
				external_id: invoiceId,
				provider_data: {
					product_id: product.id
				}
			})
			.select('*')
			.single()

		if (paymentError) {
			console.error('payment insert error', paymentError)
			return new Response(
				JSON.stringify({ error: 'Failed to create payment' }),
				{
					status: 500,
					headers: { ...corsHeaders, 'Content-Type': 'application/json' }
				}
			)
		}

		// Signature: MerchantLogin:OutSum:InvoiceID:Password#1:Shp_payment_id=...:Shp_product_id=...:Shp_user_id=...
		const signatureString = [
			ROBOKASSA_MERCHANT_LOGIN,
			outSum,
			invoiceId,
			ROBOKASSA_PASSWORD_1,
			`Shp_payment_id=${payment.id}`,
			`Shp_product_id=${product.id}`,
			`Shp_user_id=${user.id}`
		].join(':')

		const signatureValue = await md5(signatureString)

		const paymentUrl = new URL('https://auth.robokassa.ru/Merchant/Index.aspx')
		paymentUrl.searchParams.set('MerchantLogin', ROBOKASSA_MERCHANT_LOGIN)
		paymentUrl.searchParams.set('OutSum', outSum)
		paymentUrl.searchParams.set('InvoiceID', invoiceId)
		paymentUrl.searchParams.set('Description', `Premium: ${product.id}`)
		paymentUrl.searchParams.set('SignatureValue', signatureValue)
		paymentUrl.searchParams.set('Recurring', 'true')
		paymentUrl.searchParams.set('Shp_payment_id', payment.id)
		paymentUrl.searchParams.set('Shp_product_id', product.id)
		paymentUrl.searchParams.set('Shp_user_id', user.id)
		paymentUrl.searchParams.set('Culture', 'ru')
		if (ROBOKASSA_IS_TEST) {
			paymentUrl.searchParams.set('IsTest', '1')
		}

		return new Response(
			JSON.stringify({
				paymentUrl: paymentUrl.toString(),
				paymentId: payment.id,
				invoiceId
			}),
			{
				headers: { ...corsHeaders, 'Content-Type': 'application/json' }
			}
		)
	} catch (error) {
		console.error(error)
		return new Response(JSON.stringify({ error: 'Internal error' }), {
			status: 500,
			headers: { ...corsHeaders, 'Content-Type': 'application/json' }
		})
	}
})
