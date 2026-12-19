// Якщо service worker ще не встановлений, а Android надіслав «Поділитися» POST-запитом —
// просто відкриваємо застосунок, щоб не було помилки.
module.exports = (req, res) => {
    res.statusCode = 303;
    res.setHeader('Location', '/?share=unavailable');
    res.end();
};
