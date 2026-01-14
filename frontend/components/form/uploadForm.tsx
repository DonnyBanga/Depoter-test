"use client";

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMutationFunction } from "@/lib/qurey-client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export default function UploadForm() {

    const [file, setFile] = useState<File | null>(null);
    const router = useRouter();

    const { mutate, isPending } = useMutationFunction({
        url: '/upload',
        method: 'POST',
    });

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        mutate(formData, {
            onSuccess: (res) => {
                console.log(res)
                toast.success(res.message)
                router.push(`/customer-data/${res.batchId}`)
            },
            onError: (err: any) => {
                console.error('Login error:', err);
            },
        });

    };

    return (
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle>Upload Data</CardTitle>
                <CardDescription>
                    Upload customer data in an Excel file
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form
                    className="flex flex-col gap-4"
                    onSubmit={handleSubmit}
                >
                    <div className="grid gap-2">
                        <Label htmlFor="file">Upload</Label>
                        <Input
                            id="file"
                            name="file"
                            type="file"
                            accept=".xls,.xlsx"
                            required
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                        />
                    </div>

                    <Button type="submit" className="w-full" disabled={isPending} >
                        {
                            isPending ? 'loading... ' : 'Submit'
                        }
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
