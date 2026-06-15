import { Router } from 'express';
import * as controller from './feed.controller';

const router = Router();

router.get('/', controller.feed);

export default router;
