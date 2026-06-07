import express from 'express';
import { getUserData, login } from '../controllers/authController.js';

const router = express.Router();

router.get('/user-data', getUserData);
router.post('/login', login);

export default router;
