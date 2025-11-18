import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Profil from "./pages/Profil";
import Marketplace from "./pages/Marketplace";
import AjouterAnnonce from "./pages/AjouterAnnonce";
import MesAnnonces from "./pages/MesAnnonces";
import SuiviCultures from "./pages/SuiviCultures";
import Meteo from "./pages/Meteo";
import Statistiques from "./pages/Statistiques";
import Partenaires from "./pages/Partenaires";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/ajouter-annonce" element={<AjouterAnnonce />} />
          <Route path="/mes-annonces" element={<MesAnnonces />} />
          <Route path="/suivi-cultures" element={<SuiviCultures />} />
          <Route path="/meteo" element={<Meteo />} />
          <Route path="/statistiques" element={<Statistiques />} />
          <Route path="/partenaires" element={<Partenaires />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
