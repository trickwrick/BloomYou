import { AnnouncementBar } from '@/sections/AnnouncementBar';
import { IntroSplash } from '@/components/IntroSplash';
import { MobileCategoryStrip } from '@/components/MobileCategoryStrip';
import { PincodeBar } from '@/components/PincodeBar';
import { LoginPopup } from '@/components/LoginPopup';
import { Navbar } from '@/sections/Navbar';
import { HeroSection } from '@/sections/HeroSection';
import { FeaturedCollections } from '@/sections/FeaturedCollections';
import { OurStorySection } from '@/sections/OurStorySection';
import { BestsellersSection } from '@/sections/BestsellersSection';
import { BrandHighlightsSection } from '@/sections/BrandHighlightsSection';
import { LifestyleBannerSection } from '@/sections/LifestyleBannerSection';
import { TestimonialsSection } from '@/sections/TestimonialsSection';
import { NewsletterContactSection } from '@/sections/NewsletterContactSection';
import { Footer } from '@/sections/Footer';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <IntroSplash />
      <LoginPopup />
      <AnnouncementBar />
      <Navbar />
      <PincodeBar />
      <MobileCategoryStrip />
      <main className="flex-1">
        <HeroSection />
        <FeaturedCollections />
        <OurStorySection />
        <BestsellersSection />
        <BrandHighlightsSection />
        <LifestyleBannerSection />
        <TestimonialsSection />
        <NewsletterContactSection />
      </main>
      <Footer />
    </div>
  );
}
