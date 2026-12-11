import mongoose from 'mongoose';

// One row per demo account handed out to a visitor.
const schema = new mongoose.Schema(
  {
    tier: { type: Number, index: true },
    email: { type: String, index: true },
    name: String,
    login: { type: String, index: true },
    password: String,
    investorPassword: String,
    server: String,
    // Where the login actually came from. Never claim a pool account was generated.
    source: { type: String, enum: ['generated', 'deriv', 'pool'], default: 'pool' },
    metaapiAccountId: String,
    // active | attaching | capture_failed
    status: { type: String, default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model('DemoAccount', schema);
