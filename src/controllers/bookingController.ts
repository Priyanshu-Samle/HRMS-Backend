import asyncHandler from 'express-async-handler';
import { Request, Response } from 'express';
import Booking from '../models/Booking';
import Trip from '../models/Trip';


export const createBooking = asyncHandler(async (req: Request & { user?: any }, res: Response) => {
	let { tripId, seats, customerName, customerEmail, customerPhone, paymentMethod } = req.body; // seats expected to be array of seat ids
	const trip = await Trip.findById(tripId);
	if (!trip) {
		res.status(404);
		throw new Error('Trip not found');
	}

	let seatsArray: string[] = []
	if (Array.isArray(seats)) seatsArray = seats.map(String)
	else if (typeof seats === 'string') {
		try {
			const parsed = JSON.parse(seats)
			seatsArray = Array.isArray(parsed) ? parsed.map(String) : [seats]
		} catch (e) {
			seatsArray = [seats]
		}
	} else if (seats != null) {
		seatsArray = [String(seats)]
	}

	const unitPrice = Number(trip.price || 0)
	const qty = Math.max(1, seatsArray.length)
	const total = Number.isFinite(unitPrice) ? unitPrice * qty : 0

	const ticketNumber = `TKT-${Date.now().toString(36).toUpperCase().slice(-8)}`

	const booking = await Booking.create({
		user: req.user._id,
		trip: trip._id,
		seats: seatsArray,
		total,
		customerName,
		customerEmail,
		customerPhone,
		paymentMethod,
		ticketNumber,
	})

	const populated = await Booking.findById(booking._id).populate('trip').populate('user', '-password')
	res.status(201).json(populated)
})

export const getBookingById = asyncHandler(async (req: Request & { user?: any }, res: Response) => {
	const id = req.params.id;
	const booking = await Booking.findById(id).populate('trip').populate('user', '-password');
	if (!booking) {
		res.status(404);
		throw new Error('Booking not found');
	}
	// ensure owner
	if (String(booking.user._id) !== String(req.user._id)) {
		res.status(403);
		throw new Error('Forbidden');
	}
	res.json(booking);
});

export const getMyBookings = asyncHandler(async (req: Request & { user?: any }, res: Response) => {
	const bookings = await Booking.find({ user: req.user._id }).populate('trip');
	res.json(bookings);
});

// @desc get all bookings (admin)
// @route GET /api/bookings/
// @access Private/Admin
export const getAllBookings = asyncHandler(async (req: Request & { user?: any }, res: Response) => {
	// only allow admin users
	if (!req.user?.isAdmin) {
		res.status(403)
		throw new Error('Admin only')
	}
	const bookings = await Booking.find().populate('trip').populate('user', '-password')
	res.json(bookings)
})

// @desc update booking status
// @route PATCH /api/bookings/:id
// @access Private/Admin
export const updateBookingStatus = asyncHandler(async (req: Request & { user?: any }, res: Response) => {
	if (!req.user?.isAdmin) {
		res.status(403)
		throw new Error('Admin only')
	}
	const id = req.params.id
	const { status, qrVerified } = req.body
	const booking = await Booking.findById(id)
	if (!booking) {
		res.status(404)
		throw new Error('Booking not found')
	}
	if (status) booking.status = status
	if (typeof qrVerified !== 'undefined') booking.qrVerified = Boolean(qrVerified)
	await booking.save()
	const populated = await Booking.findById(id).populate('trip').populate('user', '-password')
	res.json(populated)
})

export default { createBooking, getMyBookings, getAllBookings, updateBookingStatus };
