import { Router } from 'express';
import {
  handleGetAllData,
  handlePutAllData,
  handleGetSchemes,
  handlePostScheme,
  handleGetScheme,
  handlePutScheme,
  handleDeleteScheme,
  handlePatchActiveScheme,
  handleGetConfig,
  handlePutConfig,
} from '../controllers/solarController.js';

const router = Router();

router.get('/data', handleGetAllData);
router.put('/data', handlePutAllData);

router.get('/schemes', handleGetSchemes);
router.post('/schemes', handlePostScheme);
router.get('/schemes/:id', handleGetScheme);
router.put('/schemes/:id', handlePutScheme);
router.delete('/schemes/:id', handleDeleteScheme);
router.patch('/schemes/:id/active', handlePatchActiveScheme);

router.get('/config', handleGetConfig);
router.put('/config', handlePutConfig);

export default router;
