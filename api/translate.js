const { rateLimited, clientIp, translate } = require('../lib/translator');

async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
    if (rateLimited(clientIp(req.headers, req.socket && req.socket.remoteAddress))) {
        return res.status(429).json({ error: 'too_many_requests' });
    }
    let body;
    try {
        body = req.body;
        if (typeof body === 'string') body = JSON.parse(body);
    } catch (e) {
        return res.status(400).json({ error: 'bad_request' });
    }
    const r = await translate(body);
    res.status(r.status).json(r.body);
}

module.exports = handler;
module.exports.config = { maxDuration: 30 };
