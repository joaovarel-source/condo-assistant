import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardLayout from "./components/DashboardLayout";
import NotFound from "@/pages/NotFound";
import Login from "@/pages/Login";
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
import EditorComunicacoes from "@/pages/EditorComunicacoes";
import SetupWizard from "@/pages/SetupWizard";
import Relatorios from "./pages/Relatorios";
import EntradaDados from "./pages/EntradaDados";
import Historico from "./pages/Historico";
// import Assistente from "@/pages/Assistente"; // Removido: modo manual operacional

function Router() {
  return (
    <Switch>
      <Route path={"/login"} component={Login} />
      <Route path={"/setup"} component={SetupWizard} />
      <Route path={"/"} component={Home} />
      <Route path={"/comunicacoes"} component={Comunicacoes} />
      <Route path={"/ocorrencias"} component={Ocorrencias} />
      <Route path={"/gmail-sync"} component={GmailSync} />
      <Route path={"/improxy-sync"} component={ImproxySyncPage} />
      <Route path={"/propostas-decisao"} component={PropostasDecisao} />
      <Route path={"/editor-comunicacoes"} component={EditorComunicacoes} />
      <Route path={"/sync-dashboard"} component={SyncDashboard} />
      {/* <Route path="/assistente" component={Assistente} /> */}
      <Route path={"/entrada-dados"} component={EntradaDados} />
      <Route path={"/historico"} component={Historico} />
      <Route path={"/relatorios"} component={Relatorios} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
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
