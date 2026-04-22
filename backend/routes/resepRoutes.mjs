// backend/routes/resepRoutes.mjs
import express from 'express';
import { getAllResep, createResep } from '../controllers/resepController.mjs';  // ← Tambahkan .mjs
import { validateResep } from '../middlewares/validateResep.mjs';               // ← Tambahkan .mjs

const router = express.Router();

router.get('/resepUMKM', getAllResep);
router.post('/resepUMKM', validateResep, createResep);

export default router;