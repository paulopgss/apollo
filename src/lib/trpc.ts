import { createTRPCReact } from "@trpc/react-query";
import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import type { AppRouter } from "../../../prometheus/src/routers";

export const trpc = createTRPCReact<AppRouter>();

export const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: import.meta.env.VITE_API_URL || "http://localhost:3000/trpc",
      headers() {
        const token = localStorage.getItem("firebase_token");
        const apiKey = import.meta.env.VITE_API_KEY;

        if (token) {
          return {
            Authorization: `Bearer ${token}`,
          };
        }

        if (apiKey) {
          return {
            "x-api-key": apiKey,
          };
        }

        return {};
      },
    }),
  ],
});

// Cliente vanilla para usar em serviços (fora de componentes React)
export const trpcVanilla = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: import.meta.env.VITE_API_URL || "http://localhost:3000/trpc",
      headers() {
        const token = localStorage.getItem("firebase_token");
        const apiKey = import.meta.env.VITE_API_KEY;

        if (token) {
          return {
            Authorization: `Bearer ${token}`,
          };
        }

        if (apiKey) {
          return {
            "x-api-key": apiKey,
          };
        }

        return {};
      },
    }),
  ],
});
