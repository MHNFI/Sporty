const produkController = require('./produkController');
const diskonController = require('./diskonController');

const getKatalogProduk = (req, res) => produkController.getSemuaProduk(req, res);
const getKatalogDiskon = (req, res) => diskonController.getAllDiskon(req, res);

module.exports = { getKatalogProduk, getKatalogDiskon };
