import {
  focusManager,
  MutationCache,
  QueryClient,
} from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

import { ApiError, errorMessage } from "../api/errors";
import { showToast } from "../store/toast";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: { silent?: boolean };
  }
}

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (!mutation.meta?.silent) showToast(errorMessage(error));
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failures, error) =>
        error instanceof ApiError && error.isTransient && failures < 2,
      networkMode: "always",
    },
    mutations: { networkMode: "always" },
  },
});

// React Native has no window focus events, so refetch stale data when the app returns.
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (state) =>
    focusManager.setFocused(state === "active"),
  );
}
