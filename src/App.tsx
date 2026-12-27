import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Index from "./pages/Index";
import V2 from "./pages/V2";
import V3 from "./pages/V3";
import Home from "./pages/Home";

const queryClient = new QueryClient();

// The redesigned home page is the site. The earlier site stays reachable at ?old, and the two
// looks that were not chosen at ?v2 and ?v3, until they are removed.
const query = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
const showV2 = !!query?.has("v2");
const showV3 = !!query?.has("v3");
const showOld = !!query?.has("old");

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {showOld ? <Index /> : showV3 ? <V3 /> : showV2 ? <V2 /> : <Home />}
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
