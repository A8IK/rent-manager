import mongoose, { Schema, models, model } from "mongoose";

const SettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    elecUnitRate: { type: Number, required: true, default: 13 },
    defaultServiceCharge: { type: Number, default: 0 },
    buildingName: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Settings = models.Settings || model("Settings", SettingsSchema);
