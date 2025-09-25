import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db';
import Trip from '../models/Trip';
import User from '../models/User';
import bcrypt from 'bcryptjs';

dotenv.config();

const seed = async () => {
	await connectDB();
	await Trip.deleteMany({});
	await User.deleteMany({});

	const trips = [
		{ route: 'Chicago → Los Angeles', meta: 'Non-stop · 4h 25m', date: '2024-12-26', price: 156, oldPrice: 210, rating: 4.8, reviews: 102 },
		{ route: 'Atlanta → Miami', meta: '1 Stop · 5h 10m', date: '2024-12-30', price: 129, rating: 4.9, reviews: 156 },
		{ route: 'Boston → New York', meta: 'Non-stop · 1h 10m', date: '2025-01-02', price: 89, oldPrice: 109, rating: 4.6, reviews: 88 },
	];

	await Trip.insertMany(trips);

	const salt = await bcrypt.genSalt(10);
	const hashed = await bcrypt.hash('password123', salt);
	await User.create({ name: 'Test User', email: 'test@example.com', password: hashed });

	console.log('Seeded DB');
	process.exit();
};

seed().catch((err) => {
	console.error(err);
	process.exit(1);
});
