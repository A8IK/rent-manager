import mongoose, { Schema, models, model } from "mongoose";

const RentRecordSchema = new Schema(
  {
    flat: { type: Schema.Types.ObjectId, ref: "Flat", required: true, index: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    billDate: { type: Date, default: () => new Date() },

    elecPrevReading: { type: Number, required: true, default: 0 },
    elecPresentReading: { type: Number, required: true, default: 0 },
    elecUnitRate: { type: Number, required: true, default: 0 },

    waterBill: { type: Number, default: 0 },
    monthlyRent: { type: Number, required: true, default: 0 },
    serviceCharge: { type: Number, required: true, default: 0 },
    others: { type: Number, default: 0 },
    othersNote: { type: String, default: "" },
    dueCarriedOver: { type: Number, default: 0 },

    paidAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["paid", "unpaid", "partial"],
      default: "unpaid",
    },
    paymentDate: { type: Date, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

RentRecordSchema.index({ flat: 1, year: 1, month: 1 }, { unique: true });

export const RentRecord =
  models.RentRecord || model("RentRecord", RentRecordSchema);
