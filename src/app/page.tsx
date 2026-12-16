import { BrandStorySection } from "@/components/BrandStorySection";
import { CatalogSection } from "@/components/CatalogSection";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <CatalogSection />
        <BrandStorySection />
      </main>
      <Footer />
    </>
  );
}
