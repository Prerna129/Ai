import mongoose from 'mongoose';

const journalEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    destination: String,
    title: String,
    content: String,
    photos: [String],
    mood: String,
    tripDate: Date,
  },
  { timestamps: true }
);

export default mongoose.models.JournalEntry || mongoose.model('JournalEntry', journalEntrySchema);
