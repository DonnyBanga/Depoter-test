import { Model, Schema, model } from "mongoose";
import { CustomerSchemaTypes } from "../types/types";

const customerSchema: Schema<CustomerSchemaTypes> = new Schema(
    {
        name: String,
        email: { type: String, unique: true },
        phone: String,
        age: Number
    },
    { timestamps: true }
);

export const Customer: Model<CustomerSchemaTypes> = model<CustomerSchemaTypes>("Customer", customerSchema);
