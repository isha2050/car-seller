
// brandController.js or a separate multerConfig.js
const multer = require('multer');
const path = require('path');



const express = require('express')
const { requireLogin, isAdmin } = require('../middleware/authMiddleware');
const {createBrand,updateBrand,deleteBrand, getBrand, getBrandById,upload} = require('../controllers/brandController');

const router = express.Router();




router.get('/getAll-brand',getBrand);

router.get('/getBrandBtId-brand/:slug',getBrandById);



router.post('/create-brand',upload.single('brandPictures'),requireLogin, isAdmin,createBrand);


// ✅ ✅ FIXED PUT route — ADD multer middleware
router.put(
  '/update-brand/:id',
  upload.single('brandPictures'), // ✅ REQUIRED! 
  requireLogin,
  isAdmin,
  updateBrand
);



router.delete('/delete-brand/:id',requireLogin,isAdmin,deleteBrand);

module.exports = router;