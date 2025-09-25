import mongoose, { Document, Schema } from 'mongoose';

export interface IBooking extends Document {
	user: mongoose.Types.ObjectId;
	trip: mongoose.Types.ObjectId;
	seats: string[]; // seat identifiers like "A1", "B2"
	total: number;
	customerName?: string;
	customerEmail?: string;
	customerPhone?: string;
	paymentMethod?: string;
	ticketNumber?: string;
	status?: string;
	qrVerified?: boolean;
}

const bookingSchema = new Schema<IBooking>(
	{
		user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
		trip: { type: Schema.Types.ObjectId, ref: 'Trip', required: true },
		seats: { type: [String], default: [] },
		total: { type: Number, required: true },
		customerName: { type: String },
		customerEmail: { type: String },
		customerPhone: { type: String },
		paymentMethod: { type: String },
		ticketNumber: { type: String },
		status: { type: String, default: 'Pending' },
		qrVerified: { type: Boolean, default: false },
	},
	{ timestamps: true }
);

const Booking = mongoose.models.Booking || mongoose.model<IBooking>('Booking', bookingSchema);
export default Booking;
