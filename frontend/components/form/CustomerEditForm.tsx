"use client";

import { Params, SearchParams } from "@/app/customer-data/[batchid]/edit/[id]/page";
import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "@/components/ui/label"
import { AlertCircleIcon, CheckCircle2Icon, PopcornIcon } from "lucide-react"
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import { useMutationFunction } from "@/lib/qurey-client";
import toast from "react-hot-toast";

type Props = {
    param: Params,
    searchParam: SearchParams
};

export default function CustomerEditForm({ param, searchParam }: Props) {
    // ✅ Safe extraction helper

    const getValue = (value?: string | string[]) =>
        Array.isArray(value) ? value[0] : value ?? "";

    const [formData, setFormData] = useState({
        name: getValue(searchParam.name),
        email: getValue(searchParam.email),
        phone: getValue(searchParam.phone),
        age: getValue(searchParam.age),
    });

    const errors = Array.isArray(searchParam.errors)
        ? searchParam.errors
        : searchParam.errors
            ? [searchParam.errors]
            : [];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };


    const { mutate, isPending } = useMutationFunction({
        url: `/${param.batchid}/validate-edit/${param.id}`,
        method: 'PATCH',
    });


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // 🔥 Call your update API here
        console.log("Submitting:", formData);

        mutate(formData, {
            onSuccess: (res) => {
                console.log(res)
                if (res.status === 200) {
                    toast.success(res.message)
                    window.location.href = `/customer-data/${param.batchid}`;
                }
                else if(res.status === 400) {
                    toast.success(res.message)
                    // window.location.href = `/customer-data/${param.batchid}`;
                }
                else {
                    toast.error(res.message)
                }
            },
            onError: (err: any) => {
                console.error('error:', err);
            },
        });

    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-6">
            <h2 className="text-xl font-semibold">Edit Customer</h2>

            {errors.length > 0 && (
                <Alert variant="destructive">
                    <AlertCircleIcon className="h-4 w-4" />
                    <AlertTitle>Invalid data</AlertTitle>
                    <AlertDescription>
                        <p className="mb-2">Please fix the following issues:</p>
                        <ul className="list-inside list-disc text-sm">
                            {errors.map((err, i) => (
                                <li key={i}>{err}</li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                    name="name"
                    placeholder="Name"
                    value={formData.name}
                    onChange={handleChange} disabled={isPending}
                />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleChange} disabled={isPending}
                />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                    name="phone"
                    placeholder="Phone"
                    value={formData.phone}
                    onChange={handleChange} disabled={isPending}
                />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="age">Age</Label>
                <Input
                    name="age"
                    placeholder="Age"
                    type="number"
                    value={formData.age}
                    onChange={handleChange} disabled={isPending}
                />
            </div>

            <Button disabled={isPending} type="submit" >Save Changes</Button>
        </form>
        // <div><pre>{JSON.stringify({ param, searchParam }, null, 2)}</pre></div>
    );
}
