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
            const apiUrl = process.env.NEXT_PUBLIC_API_URL;
            const trpcUrl = apiUrl
              ? apiUrl.endsWith('/trpc')
                ? apiUrl
                : `${apiUrl.replace(/\/$/, '')}/trpc`
              : 'http://localhost:4000/trpc'; // fallback for local dev only
            return trpcUrl;
          })(),
          // Send httpOnly cookies with every request
          fetch(url, options) {
            return fetch(url, {
              ...options,
              credentials: 'include',
            });
          },
          headers() {
            // Keep Authorization header as fallback during transition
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
