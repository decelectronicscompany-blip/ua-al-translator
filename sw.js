// Service worker: приймає «Поділитися» з WhatsApp (текст або голосове повідомлення)
const SHARE_CACHE = 'shared-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);
    if (event.request.method === 'POST' && url.pathname === '/share-target') {
        event.respondWith(handleShare(event.request));
    }
    // Інші запити йдуть у мережу як звичайно
});

async function handleShare(request) {
    try {
        const form = await request.formData();
        const text = [form.get('title'), form.get('text'), form.get('url')]
            .filter((v) => typeof v === 'string' && v.trim())
            .join('\n')
            .trim();
        const file = form.get('audio');

        const cache = await caches.open(SHARE_CACHE);
        await cache.delete('/__shared/text');
        await cache.delete('/__shared/audio');

        if (file && typeof file !== 'string' && file.size > 0) {
            await cache.put('/__shared/audio', new Response(file, {
                headers: { 'Content-Type': file.type || 'audio/ogg' }
            }));
            return Response.redirect(new URL('/?share=audio', self.location.origin).href, 303);
        }
        if (text) {
            await cache.put('/__shared/text', new Response(text, {
                headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            }));
            return Response.redirect(new URL('/?share=text', self.location.origin).href, 303);
        }
    } catch (e) {
        // падаємо до звичайного відкриття застосунку
    }
    return Response.redirect(new URL('/?share=empty', self.location.origin).href, 303);
}
