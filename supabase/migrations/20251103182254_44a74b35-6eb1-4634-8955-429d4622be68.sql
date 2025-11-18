-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('acheteur', 'vendeur');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT NOT NULL,
  nom TEXT,
  prenom TEXT,
  telephone TEXT,
  role app_role NOT NULL DEFAULT 'acheteur',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create trigger function for new user profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'acheteur')
  );
  RETURN NEW;
END;
$$;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create annonces (marketplace listings) table
CREATE TABLE public.annonces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendeur_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  titre TEXT NOT NULL,
  description TEXT NOT NULL,
  culture TEXT NOT NULL,
  prix DECIMAL(10,2) NOT NULL,
  unite TEXT NOT NULL,
  quantite DECIMAL(10,2) NOT NULL,
  region TEXT NOT NULL,
  ville TEXT,
  image_url TEXT,
  contact_whatsapp TEXT,
  statut TEXT DEFAULT 'active' CHECK (statut IN ('active', 'vendu', 'supprime')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.annonces ENABLE ROW LEVEL SECURITY;

-- Annonces policies
CREATE POLICY "Anyone can view active annonces"
  ON public.annonces FOR SELECT
  USING (statut = 'active');

CREATE POLICY "Vendeurs can insert their own annonces"
  ON public.annonces FOR INSERT
  WITH CHECK (auth.uid() = vendeur_id);

CREATE POLICY "Vendeurs can update their own annonces"
  ON public.annonces FOR UPDATE
  USING (auth.uid() = vendeur_id);

CREATE POLICY "Vendeurs can delete their own annonces"
  ON public.annonces FOR DELETE
  USING (auth.uid() = vendeur_id);

-- Create suivis (crop tracking) table
CREATE TABLE public.suivis_cultures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  culture TEXT NOT NULL,
  date_plantation DATE NOT NULL,
  surface_hectares DECIMAL(10,2),
  arrosage TEXT,
  fertilisation TEXT,
  maladies TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.suivis_cultures ENABLE ROW LEVEL SECURITY;

-- Suivis policies
CREATE POLICY "Users can view their own suivis"
  ON public.suivis_cultures FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own suivis"
  ON public.suivis_cultures FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own suivis"
  ON public.suivis_cultures FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own suivis"
  ON public.suivis_cultures FOR DELETE
  USING (auth.uid() = user_id);

-- Create partenaires table
CREATE TABLE public.partenaires (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  logo_url TEXT,
  description TEXT,
  site_web TEXT,
  ordre INTEGER DEFAULT 0,
  actif BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.partenaires ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active partenaires"
  ON public.partenaires FOR SELECT
  USING (actif = true);

-- Create temoignages table
CREATE TABLE public.temoignages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  role TEXT,
  commentaire TEXT NOT NULL,
  photo_url TEXT,
  note INTEGER CHECK (note >= 1 AND note <= 5),
  actif BOOLEAN DEFAULT true,
  ordre INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.temoignages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active temoignages"
  ON public.temoignages FOR SELECT
  USING (actif = true);

-- Create update triggers
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_annonces_updated_at
  BEFORE UPDATE ON public.annonces
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_suivis_updated_at
  BEFORE UPDATE ON public.suivis_cultures
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('annonces-images', 'annonces-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for annonces images
CREATE POLICY "Anyone can view annonces images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'annonces-images');

CREATE POLICY "Authenticated users can upload annonces images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'annonces-images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'annonces-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'annonces-images' AND auth.uid()::text = (storage.foldername(name))[1]);