import { Model, Schema, model } from "mongoose";
import { ImportRowStatus } from "../types/enums";
import { ImportRowSchemaTypes } from "../types/types";

const enumList = Object.values(ImportRowStatus);

const rowSchema:Schema<ImportRowSchemaTypes> = new Schema(
    {
        batchId: String,
        name: String,
        email: String,
        phone: String,
        age: Number,
        status: {
            type: String,
            enum: enumList
        },
        errors: [String]
    },
    { timestamps: true }
);

export const ImportRow:Model<ImportRowSchemaTypes> = model<ImportRowSchemaTypes>("ImportRow", rowSchema);
