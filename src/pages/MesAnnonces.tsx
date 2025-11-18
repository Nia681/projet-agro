import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, Edit } from "lucide-react";

const MesAnnonces = () => {
  const navigate = useNavigate();
  const [annonces, setAnnonces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      // Check if user is vendeur
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("user_id", session.user.id)
        .single();

      if (profile?.role !== "vendeur") {
        toast.error("Accès réservé aux vendeurs");
        navigate("/");
        return;
      }

      // Fetch user's annonces
      const { data, error } = await supabase
        .from("annonces")
        .select("*")
        .eq("vendeur_id", session.user.id)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setAnnonces(data);
      }
      setLoading(false);
    };

    checkAuthAndFetch();
  }, [navigate]);

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette annonce ?")) {
      return;
    }

    const { error } = await supabase
      .from("annonces")
      .update({ statut: "supprime" })
      .eq("id", id);

    if (error) {
      toast.error("Erreur lors de la suppression");
    } else {
      toast.success("Annonce supprimée");
      setAnnonces((prev) => prev.filter((a) => a.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2">Mes Annonces</h1>
            <p className="text-muted-foreground">
              Gérez vos annonces publiées sur le marketplace
            </p>
          </div>
          <Button onClick={() => navigate("/ajouter-annonce")}>
            Ajouter une annonce
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Chargement...</p>
          </div>
        ) : annonces.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              Vous n'avez pas encore d'annonces
            </p>
            <Button onClick={() => navigate("/ajouter-annonce")}>
              Créer ma première annonce
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {annonces.map((annonce) => (
              <Card key={annonce.id} className="overflow-hidden">
                {annonce.image_url && (
                  <img
                    src={annonce.image_url}
                    alt={annonce.titre}
                    className="w-full h-48 object-cover"
                  />
                )}
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-lg">{annonce.titre}</h3>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        annonce.statut === "active"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {annonce.statut}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{annonce.culture}</p>
                  <p className="text-primary font-bold text-xl mb-2">
                    {annonce.prix.toLocaleString()} FCFA / {annonce.unite}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Quantité: {annonce.quantite} {annonce.unite}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDelete(annonce.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Supprimer
                    </Button>
                  </div>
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

export default MesAnnonces;
