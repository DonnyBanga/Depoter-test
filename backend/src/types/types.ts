import { ImportBatchStatus, ImportRowStatus } from "./enums";

export interface CustomerSchemaTypes {
    name: string;
    email: string;
    phone: string;
    age: number;
}
export interface ImportBatchSchemaTypes {
    batchId: string;
    status: ImportBatchStatus.FINALIZED | ImportBatchStatus.UPLOADED | ImportBatchStatus.VALIDATED;
    totalRows: number;
    validCount: number;
    invalidCount: number;
    fileUrl:string
}
export interface ImportRowSchemaTypes {
    batchId: string;
    name: string;
    email: string;
    phone: string;
    age: number;
    status: ImportRowStatus.VALID | ImportRowStatus.INVALID;
    errors: string[];
}
export interface CustomerData{
    name: string;
    email: string;
    phone: string;
    age: number;
}