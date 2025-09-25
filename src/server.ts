import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import tripRoutes from './routes/tripRoutes';
import bookingRoutes from './routes/bookingRoutes';
import { notFound, errorHandler } from './middlewares/errorMiddleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect database and start server after successful connection
app.use(helmet());
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
// Enable CORS. In development echo the request origin (origin: true) so the browser sees a matching
// Access-Control-Allow-Origin header; in production lock to a configured CLIENT_ORIGIN.
const corsOptions = process.env.NODE_ENV === 'production'
	? { origin: clientOrigin, credentials: true }
	: { origin: true, credentials: true };
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => res.send('HRMS backend running'));

app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/bookings', bookingRoutes);

app.use(notFound);
app.use(errorHandler);

// Start server only after DB connection succeeds
connectDB()
	.then(() => {
		app.listen(PORT, () => {
			console.log(`Server listening on port ${PORT}`);
		});
	})
	.catch((err) => {
		console.error('Failed to start server due to DB connection error:', err);
		// exit with non-zero code to indicate startup failure
		process.exit(1);
	});
