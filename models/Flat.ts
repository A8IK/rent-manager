import mongoose, { Schema, models, model } from "mongoose";

const FlatSchema = new Schema(
  {
    flatNo: { type: String, required: true, unique: true, trim: true },
    tenantName: { type: String, default: "", trim: true },
    monthlyRent: { type: Number, required: true, default: 0 },
    serviceCharge: { type: Number, required: true, default: 0 },
    active: { type: Boolean, default: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Flat = models.Flat || model("Flat", FlatSchema);
