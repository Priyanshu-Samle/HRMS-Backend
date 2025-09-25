import express from 'express';
import { createBooking, getMyBookings, getBookingById, getAllBookings, updateBookingStatus } from '../controllers/bookingController';
import protect from '../middlewares/authMiddleware';

// note: protect sets req.user and we rely on req.user.isAdmin checks inside handlers for admin-only routes

const router = express.Router();

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/:id', protect, getBookingById);

// admin routes
router.get('/', protect, getAllBookings);
router.patch('/:id', protect, updateBookingStatus);

export default router;
