import mongoose from 'mongoose';

// Pre-created MT5 demo accounts, seeded from pool.json.
const schema = new mongoose.Schema(
  {
    tier: { type: Number, index: true },
    login: String,
    password: String,
    investorPassword: String,
    server: String,
    status: { type: String, enum: ['available', 'assigned'], default: 'available', index: true },
    assignedEmail: String,
    assignedAt: Date,
  },
  { timestamps: true }
);

schema.index({ tier: 1, login: 1 }, { unique: true });

export default mongoose.model('DemoPool', schema);
