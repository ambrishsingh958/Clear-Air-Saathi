import express from 'express';
import authRoutes from './authRoutes.js';
import postRoutes from './postRoutes.js';
import communityRoutes from './communityRoutes.js';
import newsAiRoutes from './newsAiRoutes.js';

const router = express.Router();

router.use(authRoutes);
router.use(postRoutes);
router.use(communityRoutes);
router.use(newsAiRoutes);

export default router;
