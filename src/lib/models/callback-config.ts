import {
  Schema,
  models,
  model,
  type HydratedDocument,
  type InferSchemaType,
  type Model,
} from "mongoose";

const CallbackConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    payinCallbackUrl: { type: String, default: "" },
    payoutCallbackUrl: { type: String, default: "" },
    genericCallbackUrl: { type: String, default: "" },
  },
  { timestamps: true },
);

export type CallbackConfig = InferSchemaType<typeof CallbackConfigSchema>;
export type CallbackConfigDocument = HydratedDocument<CallbackConfig>;

export const CallbackConfigModel: Model<CallbackConfig> =
  (models.CallbackConfig as Model<CallbackConfig>) ||
  model<CallbackConfig>("CallbackConfig", CallbackConfigSchema);

export const CALLBACK_CONFIG_KEY = "default";
