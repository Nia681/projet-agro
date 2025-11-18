import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, MapPin } from "lucide-react";

const regions = [
  "Toutes les régions",
  "Dakar",
  "Thiès",
  "Saint-Louis",
  "Diourbel",
  "Kaolack",
  "Fatick",
  "Kolda",
  "Matam",
  "Tambacounda",
  "Ziguinchor",
  "Louga",
  "Kaffrine",
  "Kédougou",
  "Sédhiou",
];

const cultures = [
  "Toutes les cultures",
  "Arachide",
  "Mil",
  "Maïs",
  "Riz",
  "Tomate",
  "Oignon",
  "Pastèque",
  "Manioc",
  "Niébé",
  "Sorgho",
];

const Marketplace = () => {
  const [annonces, setAnnonces] = useState<any[]>([]);
  const [filteredAnnonces, setFilteredAnnonces] = useState<any[]>([]);
  const [selectedRegion, setSelectedRegion] = useState("Toutes les régions");
  const [selectedCulture, setSelectedCulture] = useState("Toutes les cultures");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnonces();
  }, []);

  useEffect(() => {
    filterAnnonces();
  }, [selectedRegion, selectedCulture, annonces]);

  const fetchAnnonces = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("annonces")
      .select("*")
      .eq("statut", "active")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setAnnonces(data);
    }
    setLoading(false);
  };

  const filterAnnonces = () => {
    let filtered = [...annonces];

    if (selectedRegion !== "Toutes les régions") {
      filtered = filtered.filter((a) => a.region === selectedRegion);
    }

    if (selectedCulture !== "Toutes les cultures") {
      filtered = filtered.filter((a) => a.culture === selectedCulture);
    }

    setFilteredAnnonces(filtered);
  };

  const handleContactWhatsapp = (annonce: any) => {
    const message = `Bonjour, je suis intéressé(e) par votre annonce: ${annonce.titre} (${annonce.culture}) - ${annonce.prix} FCFA/${annonce.unite}`;
    const phone = annonce.contact_whatsapp || "221000000000";
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-16">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Marketplace</h1>
          <p className="text-muted-foreground">
            Découvrez les produits agricoles disponibles au Sénégal
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div>
            <label className="text-sm font-medium mb-2 block">Région</label>
            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {regions.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Culture</label>
            <Select value={selectedCulture} onValueChange={setSelectedCulture}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {cultures.map((culture) => (
                  <SelectItem key={culture} value={culture}>
                    {culture}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Chargement des annonces...</p>
          </div>
        ) : filteredAnnonces.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              Aucune annonce trouvée pour ces critères
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAnnonces.map((annonce) => (
              <Card key={annonce.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                {annonce.image_url && (
                  <img
                    src={annonce.image_url}
                    alt={annonce.titre}
                    className="w-full h-48 object-cover"
                  />
                )}
                <CardContent className="p-6">
                  <h3 className="font-bold text-xl mb-2">{annonce.titre}</h3>
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                    {annonce.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <MapPin className="h-4 w-4" />
                    <span>{annonce.region}</span>
                    {annonce.ville && <span>- {annonce.ville}</span>}
                  </div>
                  <div className="mb-4">
                    <p className="text-sm font-medium text-muted-foreground">Culture</p>
                    <p className="font-semibold">{annonce.culture}</p>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm font-medium text-muted-foreground">Quantité disponible</p>
                    <p className="font-semibold">
                      {annonce.quantite} {annonce.unite}
                    </p>
                  </div>
                  <div className="mb-4">
                    <p className="text-primary font-bold text-2xl">
                      {annonce.prix.toLocaleString()} FCFA
                    </p>
                    <p className="text-sm text-muted-foreground">par {annonce.unite}</p>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => handleContactWhatsapp(annonce)}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Contacter sur WhatsApp
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Marketplace;
