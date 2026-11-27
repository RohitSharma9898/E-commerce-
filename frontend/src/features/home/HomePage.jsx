import { CategoryShowcase } from './CategoryShowcase'
import { EditorialCollection } from './EditorialCollection'
import { FeaturedProducts } from './FeaturedProducts'
import { HeroSection } from './HeroSection'
import { NewsletterSection } from './NewsletterSection'
import { PromotionalBanner } from './PromotionalBanner'

export function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoryShowcase />
      <FeaturedProducts />
      <EditorialCollection />
      <PromotionalBanner />
      <NewsletterSection />
    </>
  )
}
