import { Router } from 'express';
import trackingRoutes from './trackingRoutes.js';
import { getCarriers } from '../controllers/trackingController.js';
import { health } from '../controllers/healthController.js';

const router = Router();
router.get('/health', health);
router.get('/carriers', getCarriers);
router.use('/tracking', trackingRoutes);
export default router;
