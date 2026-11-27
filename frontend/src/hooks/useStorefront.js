import { useContext } from 'react'
import { StorefrontContext } from '../context/storefront-context'

export function useStorefront() {
  const context = useContext(StorefrontContext)
  if (!context) {
    throw new Error('useStorefront must be used within a StorefrontProvider')
  }
  return context
}
