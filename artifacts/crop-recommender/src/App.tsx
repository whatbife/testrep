import { Layout } from "./components/layout";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Recomendar from "@/pages/recomendar";
import Recomendacoes from "@/pages/recomendacoes";
import RecomendacaoDetail from "@/pages/recomendacao-detail";
import Parcelas from "@/pages/parcelas";
import Catalogo from "@/pages/catalogo";
import CatalogoDetail from "@/pages/catalogo-detail";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/recomendar" component={Recomendar} />
        <Route path="/recomendacoes" component={Recomendacoes} />
        <Route path="/recomendacoes/:id" component={RecomendacaoDetail} />
        <Route path="/parcelas" component={Parcelas} />
        <Route path="/catalogo" component={Catalogo} />
        <Route path="/catalogo/:id" component={CatalogoDetail} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
