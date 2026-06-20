import express from 'express';
import {
  validateIncidentCreate,
  validateIncidentUpdate,
  validatePagination,
  validateGeoLocation,
} from '../middleware/validation.js';
import { protect, authorize, requireVerified } from '../middleware/auth.js';
import * as incidentController from '../controllers/incidentController.js';

const router = express.Router();

// Get incidents reported by the logged-in user
router.get(
  '/my-reports',
  protect,
  incidentController.getIncidentsByReporter
);

// Public routes
router.get('/', validatePagination, incidentController.getAllIncidents);
router.get('/nearby', validateGeoLocation, incidentController.getNearbyIncidents);
router.get('/stats', incidentController.getStatistics);
router.get('/:id', incidentController.getIncidentById);

// Protected routes
router.post(
  '/',
  protect,
  validateIncidentCreate,
  incidentController.createIncident
);

// Authority routes - View assigned incidents
router.get(
  '/authority/assigned',
  protect,
  authorize('authority', 'admin'),
  incidentController.getAssignedIncidents
);

// Authority routes - Verify incident (Real/Fake)
router.post(
  '/:id/verify',
  protect,
  authorize('authority', 'admin'),
  requireVerified,
  incidentController.verifyIncident
);

router.put(
  '/:id/status',
  protect,
  authorize('authority', 'admin'),
  requireVerified,
  validateIncidentUpdate,
  incidentController.updateIncidentStatus
);

router.post(
  '/:id/assign',
  protect,
  authorize('authority', 'admin'),
  requireVerified,
  incidentController.assignResponder
);

router.post('/:id/comment', protect, incidentController.addComment);
router.post('/:id/sos', protect, incidentController.triggerSOS);
router.put('/:id/sos/deactivate', protect, authorize('admin'), incidentController.deactivateSOS);

export default router;
