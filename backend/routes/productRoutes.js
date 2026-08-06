const express = require('express');
const router = express.Router();
const { getProducts, createProduct, uploadProductImage } = require('../controllers/productController');
const { auth } = require('../middleware/auth');
const upload = require('../config/multer');
const handleMulterError = require('../middleware/multerErrorHandler');

router.get('/', getProducts);
router.post('/', auth, createProduct);
router.post('/:id/image', auth, upload.single('image'), handleMulterError, uploadProductImage);

module.exports = router;
