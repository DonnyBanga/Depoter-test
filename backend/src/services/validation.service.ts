import { ImportRow } from "../models/importRow.model";
import { Customer } from "../models/customer.model";
import { rowSchema } from "../validators/row.validator";
import { ImportRowStatus } from "../types/enums";

export const validateBatchRows = async (batchId: string) => {
  const rows = await ImportRow.find({ batchId });

  const emailSet = new Set<string>();
  const validRows: any[] = [];
  const invalidRows: any[] = [];

  let valid = 0;
  let invalid = 0;

  // ✅ Fetch existing emails once
  const existingCustomers = await Customer.find(
    { email: { $in: rows.map(r => r.email) } },
    { email: 1 }
  ).lean();

  const existingEmailSet = new Set(
    existingCustomers.map(c => c.email)
  );

  for (const row of rows) {
    const errors: string[] = [];

    // Zod validation
    const parsed = rowSchema.safeParse({
      name: row.name,
      email: row.email,
      phone: row.phone,
      age: row.age,
    });

    if (!parsed.success) {
      parsed.error.issues.forEach(e => errors.push(e.message));
    }

    // Duplicate in file
    if (emailSet.has(row.email)) {
      errors.push("Duplicate email in uploaded file");
    }

    // Duplicate in DB
    if (existingEmailSet.has(row.email)) {
      errors.push("Email already exists in database");
    }

    emailSet.add(row.email);

    const isValid = errors.length === 0;

    row.status = isValid ? ImportRowStatus.VALID : ImportRowStatus.INVALID;

    row.errors = errors as any;

    await row.save();

    if (isValid) {
      valid++;
      validRows.push({
        id: row._id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        age: row.age,
      });
    } else {
      invalid++;
      invalidRows.push({
        id: row._id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        age: row.age,
        errors,
      });
    }
  }

  return {
    validCount: valid,
    invalidCount: invalid,
    validRows,
    invalidRows,
  };
};