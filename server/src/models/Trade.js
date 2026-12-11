import mongoose from 'mongoose';

// A single MT5 deal (an open or a close). Captured live through MetaApi streaming.
const schema = new mongoose.Schema(
  {
    accountLogin: { type: String, index: true },
    dealId: String,
    positionId: String,
    symbol: String,
    type: String,
    entryType: String,
    volume: Number,
    price: Number,
    profit: Number,
    commission: Number,
    swap: Number,
    time: Date,
  },
  { timestamps: true }
);

schema.index({ accountLogin: 1, dealId: 1 }, { unique: true });

export default mongoose.model('Trade', schema);
