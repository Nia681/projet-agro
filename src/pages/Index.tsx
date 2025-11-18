import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { ShoppingCart, LineChart, CloudSun, BarChart3, Quote } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Autoplay from "embla-carousel-autoplay";
import heroImage from "@/assets/hero-agriculture-senegal.jpg";
import marketplaceImage from "@/assets/marketplace-scene.jpg";
import farmer1 from "@/assets/farmer-1.jpg";
import farmer2 from "@/assets/farmer-2.jpg";

const Index = () => {
  const navigate = useNavigate();
  const [annonces, setAnnonces] = useState<any[]>([]);
  const [partenaires, setPartenaires] = useState<any[]>([]);
  const [temoignages, setTemoignages] = useState<any[]>([]);

  useEffect(() => {
    // Fetch recent annonces
    const fetchAnnonces = async () => {
      const { data } = await supabase
        .from("annonces")
        .select("*")
        .eq("statut", "active")
        .order("created_at", { ascending: false })
        .limit(3);
      if (data) setAnnonces(data);
    };

    // Fetch partenaires
    const fetchPartenaires = async () => {
      const { data } = await supabase
        .from("partenaires")
        .select("*")
        .eq("actif", true)
        .order("ordre");
      if (data) setPartenaires(data);
    };

    // Fetch temoignages
    const fetchTemoignages = async () => {
      const { data } = await supabase
        .from("temoignages")
        .select("*")
        .eq("actif", true)
        .order("ordre");
      if (data) setTemoignages(data);
    };

    fetchAnnonces();
    fetchPartenaires();
    fetchTemoignages();
  }, []);

  const heroImages = [heroImage, marketplaceImage];

  const services = [
    {
      icon: <ShoppingCart className="h-12 w-12 text-primary" />,
      title: "Marketplace",
      description: "Achetez et vendez vos produits agricoles directement",
      link: "/marketplace",
    },
    {
      icon: <LineChart className="h-12 w-12 text-primary" />,
      title: "Suivi des Cultures",
      description: "Gérez et suivez l'évolution de vos cultures",
      link: "/suivi-cultures",
    },
    {
      icon: <CloudSun className="h-12 w-12 text-primary" />,
      title: "Météo",
      description: "Consultez la météo agricole en temps réel",
      link: "/meteo",
    },
    {
      icon: <BarChart3 className="h-12 w-12 text-primary" />,
      title: "Statistiques",
      description: "Analysez vos données agricoles avec des graphiques",
      link: "/statistiques",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section with Carousel */}
      <section className="relative h-[500px] md:h-[600px] overflow-hidden">
        <Carousel
          opts={{ loop: true }}
          plugins={[
            Autoplay({
              delay: 5000,
            }),
          ]}
          className="w-full h-full"
        >
          <CarouselContent>
            {heroImages.map((image, index) => (
              <CarouselItem key={index}>
                <div className="relative h-[500px] md:h-[600px]">
                  <img
                    src={image}
                    alt={`Agriculture Sénégal ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/40" />
                  <div className="absolute inset-0 flex items-center">
                    <div className="container mx-auto px-4">
                      <div className="max-w-2xl text-primary-foreground">
                        <h1 className="text-4xl md:text-6xl font-bold mb-4">
                          Bienvenue sur SunuAgro
                        </h1>
                        <p className="text-lg md:text-xl mb-8 text-primary-foreground/90">
                          La plateforme agricole moderne du Sénégal. Connectez-vous avec des milliers d'agriculteurs et développez votre activité.
                        </p>
                        <div className="flex flex-wrap gap-4">
                          <Button
                            size="lg"
                            variant="secondary"
                            onClick={() => navigate("/marketplace")}
                          >
                            Découvrir le Marketplace
                          </Button>
                          <Button
                            size="lg"
                            variant="outline"
                            className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
                            onClick={() => navigate("/auth")}
                          >
                            Rejoindre SunuAgro
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>
      </section>

      {/* Services Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Nos Services
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Tout ce dont vous avez besoin pour gérer et développer votre activité agricole au Sénégal
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => (
              <Card
                key={index}
                className="hover:shadow-lg transition-all cursor-pointer group"
                onClick={() => navigate(service.link)}
              >
                <CardContent className="p-6 text-center">
                  <div className="mb-4 flex justify-center group-hover:scale-110 transition-transform">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-foreground">{service.title}</h3>
                  <p className="text-muted-foreground text-sm">{service.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Annonces Section */}
      {annonces.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Dernières Annonces
              </h2>
              <p className="text-muted-foreground">
                Découvrez les produits agricoles récemment ajoutés
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {annonces.map((annonce) => (
                <Card key={annonce.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {annonce.image_url && (
                    <img
                      src={annonce.image_url}
                      alt={annonce.titre}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <CardContent className="p-6">
                    <h3 className="font-bold text-lg mb-2">{annonce.titre}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{annonce.culture}</p>
                    <p className="text-primary font-bold text-xl mb-2">
                      {annonce.prix.toLocaleString()} FCFA / {annonce.unite}
                    </p>
                    <p className="text-sm text-muted-foreground">{annonce.region}</p>
                    <Button
                      className="w-full mt-4"
                      onClick={() => navigate("/marketplace")}
                    >
                      Voir les détails
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-8">
              <Button size="lg" onClick={() => navigate("/marketplace")}>
                Voir toutes les annonces
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Partenaires Section */}
      {partenaires.length > 0 && (
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Nos Partenaires
              </h2>
              <p className="text-muted-foreground">
                Ils nous font confiance pour développer l'agriculture au Sénégal
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {partenaires.map((partenaire) => (
                <Card key={partenaire.id} className="p-6 flex items-center justify-center">
                  {partenaire.logo_url ? (
                    <img
                      src={partenaire.logo_url}
                      alt={partenaire.nom}
                      className="max-h-20 object-contain"
                    />
                  ) : (
                    <p className="font-semibold text-center">{partenaire.nom}</p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials Section */}
      {temoignages.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Témoignages
              </h2>
              <p className="text-muted-foreground">
                Ce que nos utilisateurs disent de SunuAgro
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {temoignages.map((temoignage) => (
                <Card key={temoignage.id} className="p-6">
                  <Quote className="h-8 w-8 text-primary mb-4" />
                  <p className="text-muted-foreground mb-4 italic">
                    "{temoignage.commentaire}"
                  </p>
                  <div className="flex items-center gap-4">
                    {temoignage.photo_url ? (
                      <img
                        src={temoignage.photo_url}
                        alt={temoignage.nom}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-bold">
                          {temoignage.nom.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">{temoignage.nom}</p>
                      {temoignage.role && (
                        <p className="text-sm text-muted-foreground">{temoignage.role}</p>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default Index;
