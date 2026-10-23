import mongoose from 'mongoose';

const DesktopQuoteSchema = new mongoose.Schema(
  {
    quoteId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      default: '',
      trim: true,
    },
    location: {
      type: String,
      default: '',
      trim: true,
    },
    useCase: {
      type: String,
      default: 'General Office & Multitasking',
      trim: true,
    },
    budgetTier: {
      type: String,
      default: '',
      trim: true,
    },
    budgetRange: {
      type: String,
      default: '',
      trim: true,
    },
    quantity: {
      type: Number,
      default: 1,
    },
    components: {
      cpu: { type: String, default: '' },
      motherboard: { type: String, default: '' },
      ram: { type: String, default: '' },
      storage: { type: String, default: '' },
      secondaryStorage: { type: String, default: '' },
      gpu: { type: String, default: '' },
      psu: { type: String, default: '' },
      cabinet: { type: String, default: '' },
      cooler: { type: String, default: '' },
      monitor: { type: String, default: '' },
      peripherals: { type: String, default: '' },
      networking: { type: String, default: '' },
      os: { type: String, default: '' },
      productivity: { type: String, default: '' },
      warrantyCare: { type: String, default: '' },
      fulfillment: { type: String, default: '' },
    },
    specialRequirements: {
      type: String,
      default: '',
      trim: true,
    },
    gstin: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['New', 'Under Review', 'Quotation Sent', 'Approved', 'Closed'],
      default: 'New',
      index: true,
    },
    estimatedTotal: {
      type: Number,
      default: null,
    },
    adminNotes: {
      type: String,
      default: '',
      trim: true,
    },
    pdfDriveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    history: [
      {
        status: { type: String, required: true },
        at: { type: Date, default: Date.now },
        by: { type: String, default: 'customer' },
        note: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

DesktopQuoteSchema.index({ phone: 1, createdAt: -1 });

export const DesktopQuote = mongoose.models.DesktopQuote || mongoose.model('DesktopQuote', DesktopQuoteSchema);
