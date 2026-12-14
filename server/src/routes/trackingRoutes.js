import { Router } from 'express';
import { trackFromBody, trackFromParams } from '../controllers/trackingController.js';
import { trackingLimiter } from '../middleware/rateLimit.js';

const router = Router();
router.use(trackingLimiter);
router.post('/track', trackFromBody);
router.get('/:trackingNumber', trackFromParams);
export default router;
