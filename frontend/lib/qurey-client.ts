'use client';
import { useQuery } from "@tanstack/react-query";
import { useMutation } from '@tanstack/react-query';
import { serverFetch } from "./api";

export interface useQueryFunctionType {
    queryKey: any[];
    url: string;
    functionData: {
        method: 'GET' | 'POST' | 'PUT' | 'DELETE';
        body?: any;
        queryParams?: Record<string, any>;
        headers?: Record<string, string>;
        revalidate?: number;
    };
    enabled?: boolean;
}

export interface useMutationFunctionType {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    headers?: Record<string, string>;
    revalidate?: number;
}


export function useQueryFunction({ queryKey, url, functionData, enabled = true }: useQueryFunctionType) {
    return useQuery({
        queryKey: queryKey,
        queryFn: () => serverFetch(url, functionData),
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        enabled
    })
}


export function useMutationFunction({ url, method, headers, revalidate }: useMutationFunctionType) {
    return useMutation({
        mutationFn: (body: any) =>
            serverFetch(url, { method, body, headers, revalidate }),
    });
}
