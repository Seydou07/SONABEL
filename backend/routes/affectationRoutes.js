const express = require('express');
const router = express.Router();
const affectationController = require('../controllers/affectationController');
const { protect, admin, authorize, filterByProject, filterByUnite } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/pv_reception');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'pv-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Seuls les fichiers PDF sont autorisés'), false);
    }
  }
});


router.use(protect);

router.get('/', filterByProject, filterByUnite, affectationController.getAllAffectations);
router.get('/pending-returns', affectationController.getPendingReturns);
router.get('/:id', filterByProject, affectationController.getAffectationById);

router.post('/', authorize('admin', 'manager', 'user'), upload.single('pv_reception'), affectationController.createAffectation);
router.post('/:id/checkin', authorize('admin', 'manager', 'user'), affectationController.checkinAffectation);
router.put('/:id', authorize('admin', 'manager'), affectationController.updateAffectation);
router.delete('/:id', admin, affectationController.deleteAffectation);

module.exports = router;