import { createClient } from '@supabase/supabase-js';

// Edge API Route
export const config = {
	runtime: 'edge',
};

export default async function handler(req) {
	// Handle OPTIONS request
	if (req.method === 'OPTIONS') {
		return new Response(null, {
			status: 200,
			headers: {
				'Access-Control-Allow-Credentials': 'true',
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET,OPTIONS,POST',
				'Access-Control-Allow-Headers': 'Content-Type',
			},
		});
	}

	// Only allow POST requests
	if (req.method !== 'POST') {
		return new Response(JSON.stringify({ message: 'Method not allowed' }), {
			status: 405,
			headers: {
				'Content-Type': 'application/json',
				'Access-Control-Allow-Origin': '*',
			},
		});
	}

	try {
		const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

		const body = await req.json();
		const { refId } = body;

		if (!refId) {
			return new Response(JSON.stringify({ message: 'Referral ID is required' }), {
				status: 400,
				headers: {
					'Content-Type': 'application/json',
					'Access-Control-Allow-Origin': '*',
				},
			});
		}

		// Check if email already exists
		const { data: existingUser, error: fetchError } = await supabase.from('waitlist').select('*').eq('id', refId).single();

		if (fetchError) {
			console.error('Error fetching user:', fetchError);
			return new Response(JSON.stringify({ error: 'Error fetching user', details: fetchError.message }), {
				status: 500,
				headers: {
					'Content-Type': 'application/json',
					'Access-Control-Allow-Origin': '*',
				},
			});
		}

		if (!existingUser) {
			return new Response(JSON.stringify({ message: 'Referral ID not found' }), {
				status: 400,
				headers: {
					'Content-Type': 'application/json',
					'Access-Control-Allow-Origin': '*',
				},
			});
		}

		const { data: updatedUsers, error: updateError } = await supabase
			.from('waitlist')
			.update({ referrals: (existingUser.referrals || 0) + 1 })
			.eq('id', refId)
			.select();

		if (!updatedUsers || updatedUsers.length === 0) {
			console.error('No rows were updated');
			return new Response(JSON.stringify({ error: 'Failed to update referral count', details: 'No matching record found' }), {
				status: 404,
				headers: {
					'Content-Type': 'application/json',
					'Access-Control-Allow-Origin': '*',
				},
			});
		}

		const updatedUser = updatedUsers[0];

		if (updateError) {
			console.error('Supabase update error:', updateError);
			return new Response(JSON.stringify({ error: 'Error updating referral count', details: updateError.message }), {
				status: 500,
				headers: {
					'Content-Type': 'application/json',
					'Access-Control-Allow-Origin': '*',
				},
			});
		}

		console.log('Successfully updated user:', updatedUser);
		return new Response(JSON.stringify({ message: 'Successfully updated referral count', referrals: updatedUser.referrals }), {
			status: 200,
			headers: {
				'Content-Type': 'application/json',
				'Access-Control-Allow-Origin': '*',
			},
		});
	} catch (error) {
		console.error('Error:', error);
		return new Response(JSON.stringify({ message: 'Internal server error' }), {
			status: 500,
			headers: {
				'Content-Type': 'application/json',
				'Access-Control-Allow-Origin': '*',
			},
		});
	}
}
