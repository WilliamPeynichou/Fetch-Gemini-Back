import { Router } from 'express';

import { searchUserSafe, searchUserUnsafe } from '../controller/demo.controller.js';

const router = Router();

router.get('/safe/:email', searchUserSafe);
router.get('/unsafe/:email', searchUserUnsafe);

export default router;