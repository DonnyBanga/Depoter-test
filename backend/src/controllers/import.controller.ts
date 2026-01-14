import { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import { parseExcel } from "../services/excel.service";
import { ImportBatch } from "../models/importBatch.model";
import { ImportRow } from "../models/importRow.model";
import { validateBatchRows } from "../services/validation.service";
import { finalizeImport } from "../services/transaction.service";
import { ImportBatchStatus } from "../types/enums";
import { rowSchema } from "../validators/row.validator";
import { Customer } from "../models/customer.model";

export const uploadExcel = async (req: Request, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" })
    }

    const batchId = uuid()

    const fileUrl = `/temp/${req.file.filename}`

    const data = parseExcel(req.file.path)

    await ImportBatch.create({
        batchId,
        totalRows: data.length,
        fileUrl,
    })

    await ImportRow.insertMany(
        data.map((r: any) => ({
            batchId,
            name: r.Name,
            email: r.Email,
            phone: r.Phone,
            age: r.Age,
        }))
    )

    return res.status(200).json({
        message: "Uploaded",
        status: 200,
        batchId,
        fileUrl,
    })
}

export const validateBatch = async (req: Request, res: Response) => {
    const { batchId } = req.params;
    const result = await validateBatchRows(batchId as string);
    await ImportBatch.updateOne(
        { batchId },
        {
            status: ImportBatchStatus.VALIDATED,
            validCount: result.validCount,
            invalidCount: result.invalidCount
        }
    );

    return res.status(200).json({ message: 'Validated', status: 200, result });
};

export const validateBatchEdit = async (req: Request, res: Response) => {
  try {
    const { batchId, id } = req.params;

    const existingRow = await ImportRow.findOne({ batchId, _id: id });

    if (!existingRow) {
      return res.status(404).json({
        message: "Row not found",
        status: 404,
      });
    }

    if (existingRow.status === "VALID") {
      return res.status(409).json({
        message: "Row is already VALID and cannot be edited",
        status: 409,
      });
    }

    const parsed = rowSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid data",
        status: 400,
        errors: parsed.error.issues.map(e => e.message),
      });
    }

    const errors: string[] = [];

    // 1️⃣ Check duplicate in CUSTOMER DB
    const emailInDb = await Customer.exists({
      email: parsed.data.email,
    });

    if (emailInDb) {
      errors.push("Email already exists in database");
    }

    // 2️⃣ Check duplicate in SAME BATCH
    const emailInBatch = await ImportRow.exists({
      batchId,
      email: parsed.data.email,
      _id: { $ne: id },
    });

    if (emailInBatch) {
      errors.push("Email already exists in this batch");
    }

    if (errors.length > 0) {
      await ImportRow.findOneAndUpdate(
        { batchId, _id: id },
        {
          $set: {
            ...parsed.data,
            status: "INVALID",
            errors,
          },
        }
      );

      return res.status(400).json({ message: 'Invalid data acc', status: 400, errors });
    }

    const updatedRow = await ImportRow.findOneAndUpdate(
      { batchId, _id: id },
      {
        $set: {
          ...parsed.data,
          status: "VALID",
          errors: [],
        },
      },
      { new: true }
    );

    return res.status(200).json({
      message: "Row validated and updated successfully",
      status: 200,
      data: updatedRow,
    });

  } catch (error) {
    console.error("validateBatchEdit error:", error);

    return res.status(500).json({
      message: "Internal server error",
      status: 500,
    });
  }
};


export const finalize = async (req: Request, res: Response) => {
    try {
        const { batchId } = req.params;

        const result = await finalizeImport(batchId as string);

        if (!result.success) {
            switch (result.reason) {
                case "INVALID_ROWS_EXIST":
                    return res.status(409).json({
                        message: "Fix all invalid rows before finalizing the batch",
                    });

                case "NO_ROWS_FOUND":
                    return res.status(404).json({
                        message: "No rows found for this batch",
                    });

                case "TRANSACTION_FAILED":
                    return res.status(500).json({
                        message: "Import failed during processing",
                    });

                default:
                    return res.status(500).json({
                        message: "Unknown error occurred",
                    });
            }
        }

        return res.status(200).json({
            message: "Import completed successfully",
            status: 200,
            data: {
                batchId,
                inserted: result.insertedCount,
            },
        });

    } catch (error) {
        console.error("finalize controller error:", error);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
};