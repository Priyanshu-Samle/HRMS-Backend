import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

interface JwtPayload {
	id: string;
}

export const protect = async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
	let token: string | undefined;
	if (
		req.headers.authorization &&
		req.headers.authorization.startsWith('Bearer ')
	) {
		try {
			token = req.headers.authorization.split(' ')[1];
			const secret = process.env.JWT_SECRET || 'dev-secret';
			const decoded = jwt.verify(token, secret) as JwtPayload;
			const user = await User.findById(decoded.id).select('-password');
			if (!user) return res.status(401).json({ message: 'Not authorized' });
			req.user = user;
			next();
		} catch (error) {
			res.status(401).json({ message: 'Token invalid' });
		}
	} else {
		res.status(401).json({ message: 'No token provided' });
	}
};

export default protect;
