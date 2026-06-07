import mongoose from 'mongoose';

const tripMatchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: String,
    destination: { type: String, required: true },
    travelDates: { start: Date, end: Date },
    budget: Number,
    bio: String,
    status: { type: String, enum: ['open', 'matched', 'closed'], default: 'open' },
  },
  { timestamps: true }
);

export default mongoose.models.TripMatch || mongoose.model('TripMatch', tripMatchSchema);
