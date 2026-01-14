import { Model, Schema, model } from "mongoose";
import { ImportBatchStatus } from "../types/enums";
import { ImportBatchSchemaTypes } from "../types/types";

const enumList = Object.values(ImportBatchStatus);

const batchSchema: Schema<ImportBatchSchemaTypes> = new Schema(
  {
    batchId: {
        type: String,
    },
    status: {
      type: String,
      enum: enumList,
      default: ImportBatchStatus.UPLOADED
    },
    totalRows: Number,
    validCount: Number,
    invalidCount: Number,
    fileUrl:String,
  },
  { timestamps: true }
);

export const ImportBatch: Model<ImportBatchSchemaTypes> = model<ImportBatchSchemaTypes>("ImportBatch", batchSchema);
