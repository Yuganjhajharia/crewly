'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import React, { useState } from 'react';
import { trpc } from './client';

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: (() => {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/trpc';
            return baseUrl.endsWith('/trpc') ? baseUrl : `${baseUrl.replace(/\/$/, '')}/trpc`;
          })(),
          headers() {

            const token = typeof window !== 'undefined' ? localStorage.getItem('crewly_token') : null;
            return token ? { authorization: `Bearer ${token}` } : {};
          },
        }),
      ],
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </trpc.Provider>
  );
}
