import { useCallback, useMemo, useState } from 'react'
import { useToast } from '../hooks/useToast'
import { StorefrontContext } from './storefront-context'

export function StorefrontProvider({ children }) {
  const { toast } = useToast()

  const [cartItems, setCartItems] = useState([])
  const [wishlistIds, setWishlistIds] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const addToCart = useCallback(
    (product, quantity = 1) => {
      setCartItems((prev) => {
        const existing = prev.find((item) => item.id === product.id)
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        }
        return [...prev, { ...product, quantity }]
      })

      toast({
        title: 'Added to Shopping Bag',
        description: product.name,
        variant: 'success',
      })
    },
    [toast],
  )

  const updateCartQuantity = useCallback((productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== productId))
      return
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: nextQuantity } : item,
      ),
    )
  }, [])

  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId))
  }, [])

  const toggleWishlist = useCallback(
    (product) => {
      const exists = wishlistIds.includes(product.id)
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== product.id) : [...prev, product.id],
      )
      toast({
        title: exists ? 'Removed from Wishlist' : 'Saved to Wishlist',
        description: product.name,
        variant: 'info',
      })
    },
    [wishlistIds, toast],
  )

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  )

  const cartSubtotalPaise = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.pricePaise * item.quantity, 0),
    [cartItems],
  )

  const value = useMemo(
    () => ({
      cartItems,
      cartCount,
      cartSubtotalPaise,
      wishlistIds,
      isCartOpen,
      isSearchOpen,
      setIsCartOpen,
      setIsSearchOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      toggleWishlist,
    }),
    [
      cartItems,
      cartCount,
      cartSubtotalPaise,
      wishlistIds,
      isCartOpen,
      isSearchOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      toggleWishlist,
    ],
  )

  return (
    <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>
  )
}
