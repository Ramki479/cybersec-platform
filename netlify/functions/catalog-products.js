// Netlify serverless function — GET /api/catalog/products
// Returns public product info for the Course Catalog page

exports.handler = async (event) => {
    if (event.httpMethod !== 'GET') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    try {
        const products = [
            {
                slug: 'cybersec-platform',
                name: 'Cybersecurity Professional Training',
                description: 'Comprehensive cybersecurity training covering ethical hacking, penetration testing, network defense, cloud security, and security fundamentals. Hands-on labs, expert mentorship, and career support.',
                url: '/',
                isExternal: false,
                badge: 'active',
                tags: ['Ethical Hacking', 'Penetration Testing', 'Network Security', 'Cloud Security', 'Cryptography', 'Threat Hunting'],
                stats: [
                    { label: 'Modules', value: '14' },
                    { label: 'Students', value: '500+' },
                    { label: 'Labs', value: '20+' },
                    { label: 'Support', value: '✓' }
                ]
            },
            {
                slug: 'cissp-edge',
                name: 'CISSP Certification Prep',
                description: 'Complete CISSP exam preparation with adaptive testing, AI mentor, spaced repetition flashcards, and analytics across all 8 CISSP domains. Achieve your CISSP certification with confidence.',
                url: 'https://github.com/Ramki479/CISSPEdge',
                isExternal: true,
                badge: 'partner',
                tags: ['CISSP', 'Security Management', 'Certification', 'AI-Powered'],
                stats: [
                    { label: 'Questions', value: '1000+' },
                    { label: 'Domains', value: '8' },
                    { label: 'AI Mentor', value: '✓' },
                    { label: 'Adaptive Testing', value: '✓' }
                ]
            }
        ];

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            body: JSON.stringify(products)
        };

    } catch (err) {
        console.error('Catalog Error:', err);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Failed to load catalog products.' })
        };
    }
};
