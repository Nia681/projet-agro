import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const Partenaires = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-4">Nos Partenaires</h1>
        <p className="text-muted-foreground">Fonctionnalité en développement</p>
      </div>
      <Footer />
    </div>
  );
};

export default Partenaires;
