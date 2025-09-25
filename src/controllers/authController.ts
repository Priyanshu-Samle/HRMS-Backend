import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import generateToken from '../utils/generateToken';
import generateRefreshToken from '../utils/generateRefreshToken';
import { Response as ExResponse } from 'express';

export const registerUser = asyncHandler(async (req: Request, res: Response) => {
	const { name, email, password } = req.body;
	const userExists = await User.findOne({ email });
	if (userExists) {
		res.status(400);
		throw new Error('User already exists');
	}
	const salt = await bcrypt.genSalt(10);
	const hashed = await bcrypt.hash(password, salt);
	const user = await User.create({ name, email, password: hashed });
	if (user) {
			const refreshToken = generateRefreshToken(user._id.toString());
			user.refreshTokens = [...(user.refreshTokens || []), refreshToken];
			await user.save();

			(res as ExResponse)
				.cookie('refreshToken', refreshToken, {
					httpOnly: true,
					secure: process.env.NODE_ENV === 'production',
					sameSite: 'lax',
					maxAge: 30 * 24 * 60 * 60 * 1000,
				})
				.status(201)
				.json({ _id: user._id, name: user.name, email: user.email, token: generateToken(user._id.toString()) });
	} else {
		res.status(400);
		throw new Error('Invalid user data');
	}
});

export const authUser = asyncHandler(async (req: Request, res: Response) => {
	const { email, password } = req.body;
	const user = await User.findOne({ email });
	if (user && (await bcrypt.compare(password, user.password))) {
		const refreshToken = generateRefreshToken(user._id.toString());
		user.refreshTokens = [...(user.refreshTokens || []), refreshToken];
		await user.save();

		(res as ExResponse)
			.cookie('refreshToken', refreshToken, {
				httpOnly: true,
				secure: process.env.NODE_ENV === 'production',
				sameSite: 'lax',
				maxAge: 30 * 24 * 60 * 60 * 1000,
			})
			.json({ _id: user._id, name: user.name, email: user.email, token: generateToken(user._id.toString()), isAdmin: user.isAdmin });
	} else {
		res.status(401);
		throw new Error('Invalid email or password');
	}
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
	const cookies = (req as any).cookies;
	const token = cookies?.refreshToken;
	if (!token) {
		res.status(401);
		throw new Error('No refresh token');
	}

	try {
		const secret = process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret';
		const decoded: any = require('jsonwebtoken').verify(token, secret);
		const user = await User.findById(decoded.id);
		if (!user || !(user.refreshTokens || []).includes(token)) {
			res.status(401);
			throw new Error('Invalid refresh token');
		}
		const accessToken = generateToken(user._id.toString());
		res.json({ token: accessToken });
	} catch (err) {
		res.status(401);
		throw new Error('Invalid refresh token');
	}
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
	const cookies = (req as any).cookies;
	const token = cookies?.refreshToken;
	if (token) {
		try {
			const secret = process.env.REFRESH_TOKEN_SECRET || 'dev-refresh-secret';
			const decoded: any = require('jsonwebtoken').verify(token, secret);
			const user = await User.findById(decoded.id);
			if (user) {
			user.refreshTokens = (user.refreshTokens || []).filter((t: string) => t !== token);
				await user.save();
			}
		} catch (e) {
			// ignore
		}
	}
	(res as ExResponse)
		.clearCookie('refreshToken', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
		.json({ message: 'Logged out' });
});

export const getProfile = asyncHandler(async (req: Request & { user?: any }, res: Response) => {
	if (!req.user) {
		res.status(401);
		throw new Error('Not authorized');
	}
	const user = await User.findOne({email: req.user.email });
	res.json({ _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin});
});

export default { registerUser, authUser, refreshToken, logout, getProfile };
