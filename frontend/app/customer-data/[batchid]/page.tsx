
import ValidationResult from "@/components/pages/ValidationResult"

export default async function CustomerData({
    params,
}: {
    params: Promise<{ batchid: string }>
}) {

    const { batchid: batchID } = await params
    return (
        <div>
            <ValidationResult batchId={batchID as string} />
        </div>
    )
}
