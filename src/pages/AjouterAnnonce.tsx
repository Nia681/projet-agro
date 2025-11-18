import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { z } from "zod";

const regions = ["Dakar", "Thiès", "Saint-Louis", "Diourbel", "Kaolack", "Fatick", "Kolda", "Matam", "Tambacounda", "Ziguinchor", "Louga", "Kaffrine", "Kédougou", "Sédhiou"];

const cultures = ["Arachide", "Mil", "Maïs", "Riz", "Tomate", "Oignon", "Pastèque", "Manioc", "Niébé", "Sorgho"];

const unites = ["kg", "tonne", "sac", "unité"];

const annonceSchema = z.object({
  titre: z.string().min(5, "Le titre doit contenir au moins 5 caractères").max(100),
  description: z.string().min(10, "La description doit contenir au moins 10 caractères").max(1000),
  prix: z.number().positive("Le prix doit être positif"),
  quantite: z.number().positive("La quantité doit être positive"),
  contact_whatsapp: z.string().regex(/^\+?[0-9]{9,15}$/, "Numéro WhatsApp invalide"),
});

const AjouterAnnonce = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    culture: cultures[0],
    prix: "",
    unite: unites[0],
    quantite: "",
    region: regions[0],
    ville: "",
    contact_whatsapp: "",
  });

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error("Vous devez être connecté");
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
        toast.error("Seuls les vendeurs peuvent ajouter des annonces");
        navigate("/");
        return;
      }

      setUserId(session.user.id);
    };

    checkAuth();
  }, [navigate]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("L'image ne doit pas dépasser 5 MB");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageFile) {
      toast.error("Veuillez ajouter une image");
      return;
    }

    try {
      annonceSchema.parse({
        titre: formData.titre,
        description: formData.description,
        prix: parseFloat(formData.prix),
        quantite: parseFloat(formData.quantite),
        contact_whatsapp: formData.contact_whatsapp,
      });
    } catch (error: any) {
      toast.error(error.errors?.[0]?.message || "Erreur de validation");
      return;
    }

    setLoading(true);

    try {
      // Upload image
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from("annonces-images")
        .upload(fileName, imageFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from("annonces-images")
        .getPublicUrl(fileName);

      // Insert annonce
      const { error: insertError } = await supabase.from("annonces").insert({
        vendeur_id: userId,
        titre: formData.titre,
        description: formData.description,
        culture: formData.culture,
        prix: parseFloat(formData.prix),
        unite: formData.unite,
        quantite: parseFloat(formData.quantite),
        region: formData.region,
        ville: formData.ville,
        image_url: publicUrl,
        contact_whatsapp: formData.contact_whatsapp,
        statut: "active",
      });

      if (insertError) throw insertError;

      toast.success("Annonce ajoutée avec succès !");
      navigate("/marketplace");
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de l'ajout de l'annonce");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Ajouter une annonce</CardTitle>
              <CardDescription>
                Publiez vos produits agricoles sur le marketplace
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Image Upload */}
                <div>
                  <Label>Image du produit *</Label>
                  <div className="mt-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="h-full object-contain" />
                      ) : (
                        <div className="flex flex-col items-center">
                          <Upload className="h-12 w-12 text-muted-foreground mb-2" />
                          <p className="text-sm text-muted-foreground">
                            Cliquez pour ajouter une image
                          </p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                <div>
                  <Label htmlFor="titre">Titre de l'annonce *</Label>
                  <Input
                    id="titre"
                    value={formData.titre}
                    onChange={(e) => handleChange("titre", e.target.value)}
                    placeholder="Ex: Arachides de qualité supérieure"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    placeholder="Décrivez votre produit..."
                    rows={4}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="culture">Culture *</Label>
                    <Select value={formData.culture} onValueChange={(value) => handleChange("culture", value)}>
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

                  <div>
                    <Label htmlFor="unite">Unité *</Label>
                    <Select value={formData.unite} onValueChange={(value) => handleChange("unite", value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {unites.map((unite) => (
                          <SelectItem key={unite} value={unite}>
                            {unite}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="prix">Prix (FCFA) *</Label>
                    <Input
                      id="prix"
                      type="number"
                      step="0.01"
                      value={formData.prix}
                      onChange={(e) => handleChange("prix", e.target.value)}
                      placeholder="5000"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="quantite">Quantité *</Label>
                    <Input
                      id="quantite"
                      type="number"
                      step="0.01"
                      value={formData.quantite}
                      onChange={(e) => handleChange("quantite", e.target.value)}
                      placeholder="100"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="region">Région *</Label>
                    <Select value={formData.region} onValueChange={(value) => handleChange("region", value)}>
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
                    <Label htmlFor="ville">Ville</Label>
                    <Input
                      id="ville"
                      value={formData.ville}
                      onChange={(e) => handleChange("ville", e.target.value)}
                      placeholder="Ex: Rufisque"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="whatsapp">Numéro WhatsApp *</Label>
                  <Input
                    id="whatsapp"
                    type="tel"
                    value={formData.contact_whatsapp}
                    onChange={(e) => handleChange("contact_whatsapp", e.target.value)}
                    placeholder="+221XXXXXXXXX"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Publication..." : "Publier l'annonce"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AjouterAnnonce;
