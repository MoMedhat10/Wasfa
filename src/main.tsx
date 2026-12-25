import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App.tsx";
import { Provider } from "./provider.tsx";
import ErrorBoundary from "@/common/components/ErrorBoundary";
import ErrorScreen from "@/common/components/ErrorScreen";
import "@fontsource/gloock/400.css";
import "@fontsource/readex-pro/300.css";
import "@fontsource/readex-pro/400.css";
import "@fontsource/readex-pro/500.css";
import "@fontsource/readex-pro/600.css";
import "@/styles/globals.css";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/* The last resort: errors inside a page stop at its layout's PageBoundary. */}
    <ErrorBoundary fallback={(error) => <ErrorScreen error={error} fullScreen />}>
      <BrowserRouter>
        <Provider>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </Provider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);
