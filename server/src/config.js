import dotenv from 'dotenv';

// Loads .env from the server folder if present, otherwise from the project root.
dotenv.config({ path: ['.env', '../.env'] });

const list = (value, fallback = []) =>
  (value ? value.split(',') : fallback).map((s) => s.trim()).filter(Boolean);

export const config = {
  appName: process.env.APP_NAME || 'Demo',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri:
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/prop_demo',
  adminKey: process.env.ADMIN_KEY || 'changeme',

  // The four demo sizes a visitor can request.
  tiers: [10000, 25000, 50000, 100000],

  // Order in which provisioning strategies are attempted.
  // pool = pre-made accounts (guaranteed) | metaapi = live generation | deriv = broker API spike
  provisionOrder: list(process.env.PROVISION_ORDER, ['pool', 'metaapi', 'deriv']),

  metaapi: {
    token: process.env.METAAPI_TOKEN,
    profileId: process.env.PROFILE_ID,
    region: process.env.METAAPI_REGION || null,
    servers: list(process.env.METAAPI_SERVERS, ['ICMarketsSC-Demo', 'Exness-MT5Trial8']),
    accountType: process.env.METAAPI_ACCOUNT_TYPE || 'standard',
    keyword: process.env.METAAPI_KEYWORD || 'Raw Trading Ltd',
    phone: process.env.METAAPI_PHONE || '+2348012345678',
    magic: Number(process.env.METAAPI_MAGIC || 123456),
  },

  email: {
    provider: (process.env.EMAIL_PROVIDER || 'console').toLowerCase(),
    from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
    owner: process.env.OWNER_EMAIL || null,
    resendApiKey: process.env.RESEND_API_KEY || null,
    emailjs: {
      serviceId: process.env.EMAILJS_SERVICE_ID || null,
      templateId: process.env.EMAILJS_TEMPLATE_ID || null,
      publicKey: process.env.EMAILJS_PUBLIC_KEY || null,
      privateKey: process.env.EMAILJS_PRIVATE_KEY || null,
    },
  },
};
