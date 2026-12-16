import {
  Schema,
  models,
  model,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from "mongoose";

const CallbackResponseSchema = new Schema(
  {
    ok: { type: Boolean, required: true },
    status: Number,
    body: String,
    error: String,
  },
  { _id: false },
);

const PayinSchema = new Schema(
  {
    orderId: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    customerEmail: { type: String, required: true },
    outCome: {
      type: String,
      enum: [
        "success",
        "failed",
        "expire",
        "not_found",
        "server_error",
        "bad_request",
      ],
      required: true,
    },
    status: {
      type: String,
      enum: [
        "success",
        "failed",
        "expired",
        "pending",
        "not_found",
        "server_error",
        "bad_request",
      ],
      required: true,
      index: true,
    },
    httpStatus: { type: Number, required: true },
    paymentMethod: { type: String, default: "UPI" },
    utr: { type: String, default: "" },
    paymentLink: { type: String, default: "" },
    ip: { type: String, default: "" },
    currency: { type: String, default: "INR" },
    callbackUrl: { type: String, default: "" },
    callbackSent: { type: Boolean, default: false },
    callbackResponse: { type: CallbackResponseSchema },
    message: { type: String, default: "" },
  },
  { timestamps: true },
);

export type Payin = InferSchemaType<typeof PayinSchema>;
export type PayinDocument = HydratedDocument<Payin>;

export const PayinModel: Model<Payin> =
  (models.Payin as Model<Payin>) || model<Payin>("Payin", PayinSchema);
