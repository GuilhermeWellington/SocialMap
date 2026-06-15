import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { upload } from '../../middlewares/upload.middleware';
import * as controller from './uploads.controller';

const router = Router();

router.post('/', authenticate, upload.single('file'), controller.upload);
router.post('/multiple', authenticate, upload.array('files', 10), controller.uploadMultiple);

export default router;
