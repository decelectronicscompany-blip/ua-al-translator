// Локальний запуск (npm start) і старий хостинг на Render.
// На Vercel цей файл не використовується: там працюють функції з каталогу api/.
const express = require('express');
const path = require('path');
const core = require('./lib/translator');

const app = express();
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

function rateLimit(req, res, next) {
    if (core.rateLimited(core.clientIp(req.headers, req.ip))) {
        return res.status(429).json({ error: 'too_many_requests' });
    }
    next();
}

app.get('/api/config', (req, res) => {
    res.json({ serverStt: core.hasKey(), serverTranslate: core.hasKey() });
});

app.post(
    '/api/transcribe',
    rateLimit,
    express.raw({ type: () => true, limit: core.MAX_AUDIO_BYTES }),
    async (req, res) => {
        const r = await core.transcribe(req.body, req.headers['content-type'], req.query.lang);
        res.status(r.status).json(r.body);
    }
);
app.use('/api/transcribe', (err, req, res, next) => {
    if (err && err.type === 'entity.too.large') return res.status(413).json({ error: 'audio_too_large' });
    next(err);
});

app.post('/api/translate', rateLimit, async (req, res) => {
    const r = await core.translate(req.body);
    res.status(r.status).json(r.body);
});

app.post('/api/create-2checkout-payment', (req, res) => {
    res.json(core.checkoutUrl(req.body));
});

// Service worker має віддаватися без кешування, щоб оновлення доходили до телефонів
app.get('/sw.js', (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(__dirname, 'sw.js'));
});

const PUBLIC_FILES = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
PUBLIC_FILES.forEach((f) => {
    app.get('/' + f, (req, res) => res.sendFile(path.join(__dirname, f)));
});

app.post('/share-target', (req, res) => res.redirect(303, '/?share=unavailable'));

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}. Server STT: ${core.hasKey() ? 'ON' : 'OFF'}`);
});
