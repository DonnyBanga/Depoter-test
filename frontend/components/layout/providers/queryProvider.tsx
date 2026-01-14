"use client"

import * as React from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "react-hot-toast"

export function QueryProvider({
    children,
}: {
    children: React.ReactNode
}) {
    const [queryClient] = React.useState(
        () => new QueryClient()
    )

    return (
        <QueryClientProvider client={queryClient}>
            <Toaster
                position="top-center"
                reverseOrder={false}
            />
            {children}
        </QueryClientProvider>
    )
}