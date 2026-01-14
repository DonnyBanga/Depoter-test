"use client";

import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import Link from "next/link";
import { useParams } from "next/navigation";

export type InvalidRow = {
    id: string;
    name: string;
    email: string;
    phone: string;
    age: number;
    errors: string[];
};

export type ValidRow = {
    id: string;
    name: string;
    email: string;
    phone: string;
    age: number;
};

export type BatchValidationResult = {
    validCount: number;
    invalidCount: number;
    validRows: ValidRow[];
    invalidRows: InvalidRow[];
};

export type ValidateBatchResponse = {
    message: string;
    status: number;
    result: BatchValidationResult;
};

export type Row = ValidRow | InvalidRow;

export default function InvalidRowsTable({ data }: { data: ValidateBatchResponse }) {


    const params = useParams();
    const batchId = params.batchid as string;
    const { validRows, invalidRows } = data.result;

    return (
        <div className="space-y-10">
            {validRows.length > 0 && (
                <div>
                    <h2 className="text-lg font-semibold text-green-600 mb-2">
                        Valid Rows
                    </h2>
                    <DataTable rows={validRows} />
                </div>
            )}

            {invalidRows.length > 0 && (
                <div>
                    <h2 className="text-lg font-semibold text-red-600 mb-2">
                        Invalid Rows
                    </h2>
                    <DataTable rows={invalidRows} batchId={batchId} />
                </div>
            )}
        </div>
    );
}




function DataTable({
  rows,
  batchId,
}: {
  rows: Row[];
  batchId?: string;
}) {
  const isInvalidTable = "errors" in rows[0];

  return (
    <Table>
      <TableCaption>
        {isInvalidTable ? "Invalid Rows" : "Valid Rows"}
      </TableCaption>

      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Age</TableHead>
          {isInvalidTable && <TableHead>Errors</TableHead>}
          {isInvalidTable && (
            <TableHead className="text-right">Action</TableHead>
          )}
        </TableRow>
      </TableHeader>

      <TableBody>
        {rows.map((row) => {
          const isInvalid = "errors" in row;

          return (
            <TableRow key={row.id}>
              <TableCell className="font-medium">{row.name}</TableCell>
              <TableCell>{row.email}</TableCell>
              <TableCell>{row.phone}</TableCell>
              <TableCell>{row.age}</TableCell>

              {isInvalid && (
                <TableCell className="text-red-600">
                  <ul className="list-disc pl-4">
                    {row.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </TableCell>
              )}

              {isInvalid && batchId && (
                <TableCell className="text-right">
                  <Link
                    className="text-blue-600 hover:underline"
                    href={{
                      pathname: `/customer-data/${batchId}/edit/${row.id}`,
                      query: {
                        name: row.name,
                        email: row.email,
                        phone: row.phone,
                        age: String(row.age),
                        errors: row.errors,
                      },
                    }}
                  >
                    Edit
                  </Link>
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
