export const PLAN_LIMITS = {
  free: {
    wa: 1,
    messages: 30,
    training: false,
    multiModel: false,
    ongkir: false,
    watermark: true,
    expireDays: 3,
  },
  starter: {
    wa: 1,
    messages: 200,
    training: true,
    multiModel: true,
    ongkir: false,
    watermark: false,
    expireDays: 30,
  },
  pro: {
    wa: 3,
    messages: 700,
    training: true,
    multiModel: true,
    ongkir: true,
    watermark: false,
    expireDays: 30,
  },
  business: {
    wa: 10,
    messages: 2000,
    training: true,
    multiModel: true,
    ongkir: true,
    watermark: false,
    expireDays: 30,
  },
} as const

export const CREDIT_PACKAGES = [
  { id: "starter", name: "Starter", price: 25000, messages: 200, bonus: 0 },
  { id: "basic", name: "Basic", price: 50000, messages: 500, bonus: 0 },
  { id: "plus", name: "Plus", price: 100000, messages: 1200, bonus: 200 },
  { id: "pro", name: "Pro", price: 200000, messages: 3000, bonus: 500 },
] as const

export const SUBSCRIPTION_PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: 99000,
    features: [
      "1 Nomor WhatsApp",
      "200 Pesan Balasan AI / Bulan",
      "Latih AI (FAQ & File)",
      "Multi-Model Routing",
      "Tanpa Watermark",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 199000,
    popular: true,
    features: [
      "3 Nomor WhatsApp",
      "700 Pesan Balasan AI / Bulan",
      "Latih AI (FAQ, File, & URL)",
      "Multi-Model Routing",
      "Cek Ongkir Otomatis (Biteship)",
      "Tanpa Watermark",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: 399000,
    features: [
      "10 Nomor WhatsApp",
      "2000 Pesan Balasan AI / Bulan",
      "Latih AI (FAQ, File, & URL)",
      "Multi-Model Routing",
      "Cek Ongkir Otomatis (Biteship)",
      "API Access",
      "Priority Support",
      "Tanpa Watermark",
    ],
  },
] as const
