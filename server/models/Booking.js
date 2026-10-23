import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    tokenId: {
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
      trim: true,
      default: '',
    },
    address: {
      type: String,
      default: '',
      trim: true,
    },
    deviceType: {
      type: String,
      default: 'Laptop',
      trim: true,
    },
    brandModel: {
      type: String,
      default: '',
      trim: true,
    },
    issueDescription: {
      type: String,
      required: true,
    },
    serviceType: {
      type: String,
      enum: ['Doorstep Diagnostic', 'Workshop Drop-off', 'Express Pickup'],
      default: 'Doorstep Diagnostic',
    },
    status: {
      type: String,
      enum: [
        'New',
        'Under Inspection',
        'Estimate Ready',
        'In Progress',
        'Repaired',
        'Completed',
        'Delivered',
        'Cancelled',
      ],
      default: 'New',
      index: true,
    },
    estimatedCost: {
      type: Number,
      default: 0,
    },
    finalCost: {
      type: Number,
      default: 0,
    },
    technicianNotes: {
      type: String,
      default: '',
    },
    history: [
      {
        status: String,
        timestamp: { type: Date, default: Date.now },
        updatedBy: { type: String, default: 'System' },
        note: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

export const Booking = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
