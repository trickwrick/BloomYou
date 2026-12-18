import mongoose, { Document, Schema } from 'mongoose';

export interface IInquiry extends Document {
  email: string;
  name?: string;
  message?: string;
  type: 'newsletter' | 'contact';
  createdAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ['newsletter', 'contact'],
      default: 'contact',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const Inquiry =
  mongoose.models.Inquiry || mongoose.model<IInquiry>('Inquiry', InquirySchema);
