import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardLayout from "./components/DashboardLayout";
import NotFound from "@/pages/NotFound";
import Login from "@/pages/Login";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Ocorrencias from "./pages/Ocorrencias";
import GmailSync from "./pages/GmailSync";
import ImproxySyncPage from "./pages/ImproxySyncPage";
import SetupWizard from "@/pages/SetupWizard";
import Condominios from "./pages/Condominios";
import CondominioDetalhe from "./pages/CondominioDetalhe";
import Assembleias from "./pages/Assembleias";
import Atas from "./pages/Atas";
import Judicial from "./pages/Judicial";
import Sinistros from "./pages/Sinistros";
import Inspecoes from "./pages/Inspecoes";
import Obras from "./pages/Obras";
import Faturacao from "./pages/Faturacao";
import Contratos from "./pages/Contratos";
import SinistrosReembolsos from "./pages/SinistrosReembolsos";
import Chaves from "./pages/Chaves";
import Visitas from "./pages/Visitas";
import LogsSincronizacao from "./pages/LogsSincronizacao";
import Calendario from "./pages/Calendario";
import Extintores from "./pages/Extintores";
import QuotaExtra from "./pages/QuotaExtra";
import Fornecedores from "./pages/Fornecedores";
import Relatorios from "./pages/Relatorios";

function Router() {
  return (
    <Switch>
      <Route path={"/login"} component={Login} />
      <Route path={"/setup"} component={SetupWizard} />
      <Route path={"/"} component={Home} />
      <Route path={"/ocorrencias"} component={Ocorrencias} />
      <Route path={"/gmail-sync"} component={GmailSync} />
      <Route path={"/improxy-sync"} component={ImproxySyncPage} />
      <Route path={"/condominios"} component={Condominios} />
      <Route path={"/condominio/:id"} component={CondominioDetalhe} />
      <Route path={"/assembleias"} component={Assembleias} />
      <Route path={"/atas"} component={Atas} />
      <Route path={"/judicial"} component={Judicial} />
      <Route path={"/sinistros"} component={Sinistros} />
      <Route path={"/inspecoes"} component={Inspecoes} />
      <Route path={"/obras"} component={Obras} />
      <Route path={"/faturacao"} component={Faturacao} />
      <Route path={"/fornecedores"} component={Fornecedores} />
      <Route path={"/contratos"} component={Contratos} />
      <Route path={"/sinistros-reembolsos"} component={SinistrosReembolsos} />
      <Route path={"/chaves"} component={Chaves} />
      <Route path={"/visitas"} component={Visitas} />
      <Route path={"/logs-sincronizacao"} component={LogsSincronizacao} />
      <Route path={"/calendario"} component={Calendario} />
      <Route path={"/extintores"} component={Extintores} />
      <Route path={"/quota-extra"} component={QuotaExtra} />
      <Route path={"/relatorios"} component={Relatorios} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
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
