import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Headers':
		'authorization, content-type, x-client-info, apikey'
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

		const body = await request.json().catch(() => ({}))
		const productGroup = (body.productGroup as string) || 'premium'

		const { data: subscription, error: subscriptionError } = await supabase
			.from('subscriptions')
			.select('*')
			.eq('user_id', user.id)
			.eq('product_group', productGroup)
			.maybeSingle()

		if (subscriptionError) {
			return new Response(
				JSON.stringify({ error: 'Failed to load subscription' }),
				{
					status: 500,
					headers: { ...corsHeaders, 'Content-Type': 'application/json' }
				}
			)
		}

		if (!subscription || subscription.status !== 'active') {
			return new Response(JSON.stringify({ error: 'No active subscription' }), {
				status: 400,
				headers: { ...corsHeaders, 'Content-Type': 'application/json' }
			})
		}

		// Soft cancel — access remains until expires_at
		// For Robokassa: stop initiating recurring charges (auto_renew = false)
		const { error: updateError } = await supabase
			.from('subscriptions')
			.update({
				status: 'cancelled',
				cancelled_at: new Date().toISOString(),
				auto_renew: false
			})
			.eq('id', subscription.id)

		if (updateError) {
			// RLS blocks update from client — use admin via service role through another path
			// For cancel we need service role because policy is SELECT-only
			const supabaseAdmin = createClient(
				Deno.env.get('SUPABASE_URL')!,
				Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
			)

			const { error: adminUpdateError } = await supabaseAdmin
				.from('subscriptions')
				.update({
					status: 'cancelled',
					cancelled_at: new Date().toISOString(),
					auto_renew: false
				})
				.eq('id', subscription.id)
				.eq('user_id', user.id)

			if (adminUpdateError) {
				console.error(adminUpdateError)
				return new Response(JSON.stringify({ error: 'Failed to cancel' }), {
					status: 500,
					headers: { ...corsHeaders, 'Content-Type': 'application/json' }
				})
			}
		}

		return new Response(JSON.stringify({ success: true }), {
			headers: { ...corsHeaders, 'Content-Type': 'application/json' }
		})
	} catch (error) {
		console.error(error)
		return new Response(JSON.stringify({ error: 'Internal error' }), {
			status: 500,
			headers: { ...corsHeaders, 'Content-Type': 'application/json' }
		})
	}
})
