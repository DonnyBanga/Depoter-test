"use client";

import { useQueryFunction } from "@/lib/qurey-client";
import TableData from "../table/TableData";
import FinalizeButton from "./FinalizeButton";

export default function ValidationResult({ batchId }: { batchId: string }) {
  const { data, isLoading, isFetching } = useQueryFunction({
    queryKey: ['customer-batch-data', batchId],
    url: `/${batchId}/validate`,
    functionData: {
      method: 'POST',
    },
  });

  const result = data?.result;

  const canFinalize = Number(result?.invalidCount) === 0;

  return (
    <div>
      <div className="max-w-4xl mx-auto p-4 flex items-center justify-center gap-3 flex-col">
        {isLoading || isFetching ? (
          <p>Loading...</p>
        ) : (
          <>
            <TableData data={data} />

            {canFinalize && (
              <FinalizeButton batchId={batchId} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
