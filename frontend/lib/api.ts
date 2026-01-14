"use server";

export type RequestMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export interface ServerFetchOptions {
    method?: RequestMethod;
    body?: any;
    queryParams?: Record<string, string | number>;
    headers?: Record<string, string>;
    revalidate?: number;
}


export async function serverFetch<T = any>(
    url: string,
    {
        method = "GET",
        body,
        queryParams,
        headers,
        revalidate = 0,
    }: ServerFetchOptions = {}
): Promise<T> {
    try {
        if (!process.env.NODEURL) {
            throw new Error("NODEURL environment variable is missing");
        }

        const query = queryParams
            ? "?" +
            new URLSearchParams(
                Object.entries(queryParams).map(([k, v]) => [k, String(v)])
            ).toString()
            : "";

        const fullUrl = `${process.env.NODEURL}${url}${query}`;

        const fetchOptions: RequestInit = {
            method,
            headers: {
                Accept: "application/json",
                ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
                ...headers,
            },
            next: revalidate > 0 ? { revalidate } : undefined,
            cache: revalidate === 0 ? "no-store" : undefined,
        };

        if (body && method !== "GET") {
            fetchOptions.body =
                body instanceof FormData ? body : JSON.stringify(body);
        }

        const response = await fetch(fullUrl, fetchOptions);

        console.log({fullUrl, fetchOptions,response})

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(
                `API Error (${response.status}): ${errorData.message || response.statusText}`
            );
        }

        const data: T = await response.json();
        return data;
    } catch (error: any) {
        console.error('Server action fetch error:', error);
        throw error;
    }
}