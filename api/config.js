const { hasKey } = require('../lib/translator');

// Клієнт питає, чи доступне серверне розпізнавання/переклад
module.exports = (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ serverStt: hasKey(), serverTranslate: hasKey() });
};
