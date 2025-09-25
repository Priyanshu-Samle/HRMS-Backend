import asyncHandler from 'express-async-handler';
import { Request, Response } from 'express';
import Trip from '../models/Trip';

export const getTrips = asyncHandler(async (req: Request, res: Response) => {
	const trips = await Trip.find({}).sort({ createdAt: -1 });
	res.json(trips);
});

export const createTrip = asyncHandler(async (req: Request, res: Response) => {
	const { from, to, price, meta, date, oldPrice, totalSeats } = req.body;
	const route = `${from} → ${to}`;
	const trip = new Trip({ from, to, route, price, meta, date, oldPrice, totalSeats, availableSeats: totalSeats });
	const created = await trip.save();
	res.status(201).json(created);
});

export const getTripById = asyncHandler(async (req: Request, res: Response) => {
	const trip = await Trip.findById(req.params.id);
	if (!trip) {
		res.status(404);
		throw new Error('Trip not found');
	}
	res.json(trip);
});

export const deleteTrip = asyncHandler(async (req: Request & { user?: any }, res: Response) => {
	const trip = await Trip.findById(req.params.id);
	if (!trip) {
		res.status(404);
		throw new Error('Trip not found');
	}
	await trip.remove();
	res.json({ message: 'Trip removed' });
});

export default { getTrips, createTrip };
