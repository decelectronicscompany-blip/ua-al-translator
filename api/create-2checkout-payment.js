const { checkoutUrl } = require('../lib/translator');

// УВАГА: це ще заглушка (див. lib/translator.js)
module.exports = (req, res) => {
    if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
    let body = {};
    try { body = req.body || {}; } catch (e) {}
    res.status(200).json(checkoutUrl(body));
};
