import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  category: { type: String, enum: ['transport', 'stay', 'food', 'activities', 'shopping', 'other'] },
  amount: { type: Number, required: true },
  note: String,
  date: { type: Date, default: Date.now },
});

const budgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tripName: String,
    totalBudget: { type: Number, required: true },
    dailyBudget: Number,
    expenses: [expenseSchema],
    alertThreshold: { type: Number, default: 0.9 },
  },
  { timestamps: true }
);

budgetSchema.virtual('spent').get(function () {
  return this.expenses.reduce((sum, e) => sum + e.amount, 0);
});

export default mongoose.models.Budget || mongoose.model('Budget', budgetSchema);
