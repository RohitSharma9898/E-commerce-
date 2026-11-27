import { useState } from 'react'
import { PageTransition } from '../../motion/PageTransition'
import { CartPlaceholderDrawer } from './CartPlaceholderDrawer'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { SearchOverlay } from './SearchOverlay'
import { WishlistDrawer } from './WishlistDrawer'

export function SiteLayout() {
  const [isWishlistOpen, setIsWishlistOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <Navbar onOpenWishlist={() => setIsWishlistOpen(true)} />
      <main className="flex-1">
        <PageTransition />
      </main>
      <Footer />
      <SearchOverlay />
      <CartPlaceholderDrawer />
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
      />
    </div>
  )
}
