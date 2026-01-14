"use client";


import { useMutationFunction } from "@/lib/qurey-client";
import { Button } from "../ui/button";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function FinalizeButton({ batchId }: { batchId: string }) {

    const router = useRouter()
    const { mutate, isPending } = useMutationFunction({
        url: `/${batchId}/finalize`,
        method: 'POST',
    });

    const finalize = async () => {
        mutate({}, {
            onSuccess: (res) => {
                console.log(res)
                toast.success(res.message);
                router.push(`/`)
            },
            onError: (err: any) => {
                console.error('error:', err);
            },
        });
    };


    return (
        <Button disabled={isPending} onClick={finalize}>
            Finalize Import
        </Button>
    );
}
