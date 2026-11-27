import { cloneElement } from 'react'
import { useLocation, useNavigationType, useOutlet } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { pageVariants } from './variants'

/**
 * Wraps React Router Outlet with smooth exit/enter page transitions
 * while preserving browser back/forward scroll behavior on POP navigations.
 */
export function PageTransition() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const outlet = useOutlet()

  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        if (navigationType !== 'POP') {
          window.scrollTo({ top: 0, behavior: 'auto' })
        }
      }}
    >
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        {outlet ? cloneElement(outlet, { key: location.pathname }) : null}
      </motion.div>
    </AnimatePresence>
  )
}
