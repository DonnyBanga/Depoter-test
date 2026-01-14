import mongoose from "mongoose";
import { ImportRow } from "../models/importRow.model";
import { Customer } from "../models/customer.model";
import { ImportBatch } from "../models/importBatch.model";
import { ImportBatchStatus, ImportRowStatus } from "../types/enums";

export const finalizeImport = async (batchId: string) => {
    const invalidRow = await ImportRow.findOne({
        batchId,
        status: ImportRowStatus.INVALID,
    });

    if (invalidRow) {
        return {
            success: false,
            reason: "INVALID_ROWS_EXIST",
        };
    }

    const rows = await ImportRow.find({ batchId });

    if (!rows.length) {
        return {
            success: false,
            reason: "NO_ROWS_FOUND",
        };
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        await Customer.insertMany(
            rows.map(r => ({
                name: r.name,
                email: r.email,
                phone: r.phone,
                age: r.age,
            })),
            { session }
        );

        await ImportBatch.updateOne(
            { batchId },
            { status: ImportBatchStatus.FINALIZED },
            { session }
        );

        await session.commitTransaction();

        return {
            success: true,
            insertedCount: rows.length,
        };

    } catch (err) {
        await session.abortTransaction();

        return {
            success: false,
            reason: "TRANSACTION_FAILED",
        };

    } finally {
        session.endSession();
    }
};

