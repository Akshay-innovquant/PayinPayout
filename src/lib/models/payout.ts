import {
  Schema,
  models,
  model,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from "mongoose";

const PayoutSchema = new Schema(
  {
    orderId: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    mode: { type: String, required: true },
    beneficiaryName: { type: String, required: true },
    beneficiaryAccount: { type: String, required: true },
    beneficiaryIfsc: { type: String, required: true },
    beneficiaryBank: { type: String, required: true },
    beneficiaryPhone: { type: String, required: true },
    beneficiaryEmail: { type: String, required: true },
    outCome: {
      type: String,
      enum: ["success", "failed", "not_found", "server_error", "bad_request"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "failed", "success", "not_found", "server_error", "bad_request"],
      required: true,
      index: true,
    },
    httpStatus: { type: Number, required: true },
    message: { type: String, required: true },
    success: { type: Boolean, required: true },
  },
  { timestamps: true },
);

export type Payout = InferSchemaType<typeof PayoutSchema>;
export type PayoutDocument = HydratedDocument<Payout>;

export const PayoutModel: Model<Payout> =
  (models.Payout as Model<Payout>) || model<Payout>("Payout", PayoutSchema);
