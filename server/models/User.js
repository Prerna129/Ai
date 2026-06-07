import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, sparse: true },
    destination: { type: String, trim: true },
    stateOrUT: { type: String, trim: true },
    totalBudget: { type: Number, min: 0, default: 0 },
    travelHistory: [{ destination: String, visitedAt: Date, rating: Number }],
    preferences: { tags: [String], travelStyle: String },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
