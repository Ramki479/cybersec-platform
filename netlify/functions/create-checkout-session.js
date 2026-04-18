const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    try {
        const { planId, planName, amount, currency } = JSON.parse(event.body || '{}');

        if (!planId || !amount || !currency) {
            return { statusCode: 400, body: JSON.stringify({ error: 'Plan details are missing' }) };
        }

        // Determine site URL for redirect
        const siteUrl = process.env.URL || 'http://localhost:8888';

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: currency.toLowerCase(),
                        product_data: {
                            name: planName || 'CyberSec Course Plan',
                        },
                        unit_amount: Math.round(amount * 100),
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${siteUrl}/success.html?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${siteUrl}/cancel.html`,
        });

        return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: session.url })
        };

    } catch (err) {
        console.error('Stripe Error:', err);
        return { statusCode: 500, body: JSON.stringify({ error: 'Failed to create checkout session' }) };
    }
};
