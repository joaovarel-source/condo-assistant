import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardLayout from "./components/DashboardLayout";
import NotFound from "@/pages/NotFound";
import SyncDashboard from "@/pages/SyncDashboard";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Comunicacoes from "./pages/Comunicacoes";
import Ocorrencias from "./pages/Ocorrencias";
import GmailSync from "./pages/GmailSync";
import ImproxySyncPage from "./pages/ImproxySyncPage";
import PropostasDecisao from "./pages/PropostasDecisao";
import EditorComunicacoes from "./pages/EditorComunicacoes";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/comunicacoes"} component={Comunicacoes} />
      <Route path={"/ocorrencias"} component={Ocorrencias} />
      <Route path={"/gmail-sync"} component={GmailSync} />
      <Route path={"/improxy-sync"} component={ImproxySyncPage} />
      <Route path={"/propostas-decisao"} component={PropostasDecisao} />
      <Route path={"/editor-comunicacoes"} component={EditorComunicacoes} />
      <Route path={"/sync-dashboard"} component={SyncDashboard} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <DashboardLayout>
            <Router />
          </DashboardLayout>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
