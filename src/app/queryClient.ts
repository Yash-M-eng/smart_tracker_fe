import { QueryClient } from "@tanstack/react-query";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 10_000,
        gcTime: 1000 * 60 * 60,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

