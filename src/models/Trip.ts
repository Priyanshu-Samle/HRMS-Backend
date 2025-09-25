import mongoose, { Document, Schema } from 'mongoose';

export interface ITrip extends Document {
	from: string;
	to: string;
	route: string; // convenience: "From → To"
	meta?: string;
	date?: string; // ISO string or readable date
	price: number;
	oldPrice?: number;
	rating?: number;
	reviews?: number;
	totalSeats?: number;
	availableSeats?: number;
}

const tripSchema = new Schema<ITrip>(
	{
		from: { type: String, required: true },
		to: { type: String, required: true },
		route: { type: String, required: true },
		meta: { type: String },
		date: { type: String },
		price: { type: Number, required: true },
		oldPrice: { type: Number },
		rating: { type: Number, default: 4.5 },
		reviews: { type: Number, default: 0 },
		totalSeats: { type: Number, default: 0 },
		availableSeats: { type: Number, default: 0 },
	},
	{ timestamps: true }
);

const Trip = mongoose.models.Trip || mongoose.model<ITrip>('Trip', tripSchema);
export default Trip;
