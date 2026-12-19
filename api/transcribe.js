const { MAX_AUDIO_BYTES, rateLimited, clientIp, transcribe } = require('../lib/translator');

// Читаємо сирі байти аудіо самі (не чіпаємо req.body, щоб Vercel його не розбирав)
function readRaw(req, limit) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let size = 0;
        req.on('data', (c) => {
            size += c.length;
            if (size <= limit) chunks.push(c); // решту дочитуємо й відкидаємо, щоб відповісти 413
        });
        req.on('end', () => {
            if (size > limit) reject(Object.assign(new Error('too_large'), { code: 'too_large' }));
            else resolve(Buffer.concat(chunks));
        });
        req.on('error', reject);
    });
}

async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
    if (rateLimited(clientIp(req.headers, req.socket && req.socket.remoteAddress))) {
        return res.status(429).json({ error: 'too_many_requests' });
    }
    let buf;
    try {
        buf = await readRaw(req, MAX_AUDIO_BYTES);
    } catch (e) {
        if (e.code === 'too_large') return res.status(413).json({ error: 'audio_too_large' });
        return res.status(400).json({ error: 'bad_request' });
    }
    const lang = (req.query && req.query.lang) || '';
    const r = await transcribe(buf, req.headers['content-type'], lang);
    res.status(r.status).json(r.body);
}

module.exports = handler;
module.exports.config = { maxDuration: 60 };
