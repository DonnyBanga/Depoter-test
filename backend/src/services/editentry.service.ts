
import { ImportRow } from "../models/importRow.model";
import { Customer } from "../models/customer.model";
import { rowSchema } from "../validators/row.validator";
import { ImportRowStatus } from "../types/enums";

interface ValidateBatchEditResult {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  rowStatus: ImportRowStatus;
  errors: string[];
}


export const validateBatchEditService = async (
  batchId: string,
  rowId: string,
  body: any
): Promise<ValidateBatchEditResult> => {
  // 1️⃣ Find row
  const row = await ImportRow.findOne({ batchId, _id: rowId });

  if (!row) {
    throw new Error("ROW_NOT_FOUND");
  }

  // 2️⃣ Merge existing data with edits
  const updatedData = {
    name: body.name ?? row.name,
    email: body.email ?? row.email,
    phone: body.phone ?? row.phone,
    age: body.age ?? row.age,
  };

  // 3️⃣ Zod validation
  const parsed = rowSchema.safeParse(updatedData);
  const errors: string[] = [];

  if (!parsed.success) {
    parsed.error.issues.forEach(e => errors.push(e.message));
  }

  // 4️⃣ Duplicate email in same batch (exclude self)
  const duplicateInBatch = await ImportRow.findOne({
    batchId,
    email: updatedData.email,
    _id: { $ne: rowId },
  });

  if (duplicateInBatch) {
    errors.push("Duplicate email in uploaded file");
  }

  // 5️⃣ Duplicate email in Customer collection
  const existsInCustomer = await Customer.findOne({
    email: updatedData.email,
  });

  if (existsInCustomer) {
    errors.push("Email already exists in database");
  }

  // 6️⃣ Update row
  const isValid = errors.length === 0;

  row.set({
    ...updatedData,
    status: isValid
      ? ImportRowStatus.VALID
      : ImportRowStatus.INVALID,
    errors,
  });

  await row.save();

  return {
    id: row._id.toString(),
    name: row.name,
    email: row.email,
    phone: row.phone,
    age: row.age,
    rowStatus: row.status,
    errors: row.errors as string[],
  };
};