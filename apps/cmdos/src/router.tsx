import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { handlePossibleLockoutError } from "@/lib/membership-lockout";

export const getRouter = () => {
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        handlePossibleLockoutError(error, queryClient);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        handlePossibleLockoutError(error, queryClient);
      },
    }),
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
