import express from 'express';
import { getTrips, createTrip, getTripById, deleteTrip } from '../controllers/tripController';
import protect from '../middlewares/authMiddleware';

const router = express.Router();

router.route('/').get(getTrips).post(protect, createTrip);
router.route('/:id').get(getTripById).delete(protect, deleteTrip);

export default router;
