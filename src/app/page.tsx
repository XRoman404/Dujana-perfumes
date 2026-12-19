import { BrandStorySection } from "@/components/BrandStorySection";
import { CatalogSection } from "@/components/CatalogSection";
import { ClientImpressionsSection } from "@/components/ClientImpressionsSection";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="overflow-x-hidden lg:overflow-x-visible">
        <Hero />
        <CatalogSection />
        <BrandStorySection />
        <ClientImpressionsSection />
      </main>
      <Footer />
    </>
  );
}
