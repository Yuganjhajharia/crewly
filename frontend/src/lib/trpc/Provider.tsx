'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import React, { useState } from 'react';
import { trpc } from './client';

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error: any) => {
          // Don't retry on auth errors
          if (error?.data?.code === 'UNAUTHORIZED') return false;
          return failureCount < 2;
        },
      },
    },
  });
}

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    const client = makeQueryClient();
    client.setDefaultOptions({
      queries: {
        ...client.getDefaultOptions().queries,
      },
      mutations: {
        ...client.getDefaultOptions().mutations,
      },
    });
    // Global error handler: redirect to login on UNAUTHORIZED
    client.getQueryCache().subscribe((event) => {
      if (event.type === 'updated' && event.action.type === 'error') {
        const error = event.action.error as any;
        if (error?.data?.code === 'UNAUTHORIZED' && typeof window !== 'undefined') {
          localStorage.removeItem('crewly_token');
          localStorage.removeItem('crewly_user');
          localStorage.removeItem('crewly_active_role');
          window.location.href = '/login';
        }
      }
    });
    return client;
  });

  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: (() => {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL;
            if (!apiUrl) return 'http://localhost:3001/trpc'; // fallback for local dev only

            const cleanBaseUrl = apiUrl.replace(/\/+$/, '');
            return cleanBaseUrl.endsWith('/trpc')
              ? cleanBaseUrl
              : `${cleanBaseUrl}/trpc`;
          })(),
          fetch(url, options) {
            return fetch(url, {
              ...options,
              credentials: 'include',
            });
          },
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
