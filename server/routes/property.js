const express = require('express');
const multer = require('multer');
const path = require('path');

const router = express.Router();
const propertyController = require('../controllers/property.controller');

// =====================
// MULTER STORAGE
// =====================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/properties'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});


// =====================
// ROUTES
// =====================
router.get('/type', propertyController.propertyTypeList);
router.post('/type', propertyController.addPropertyType);

router.post('/new', upload.array('propImages'), propertyController.addNewProperty);
router.get('/list/:userId', propertyController.getUserList);
router.get('/list', propertyController.getFullList);
router.get('/single/:propertySlug', propertyController.getSingleProperty);
router.get('/showGFSImage/:filename', propertyController.showGFSImage);
router.post('/markAsSold/:propertySlug', propertyController.markAsSold);
router.get('/filter', propertyController.filterProperties);

module.exports = router;
