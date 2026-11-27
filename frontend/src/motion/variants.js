import { EDITORIAL_TRANSITION, FAST_TRANSITION, MODAL_TRANSITION } from './transitions'

export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: EDITORIAL_TRANSITION.ease },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.18, ease: EDITORIAL_TRANSITION.ease },
  },
}

export const fadeUpVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: EDITORIAL_TRANSITION,
  },
}

export const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
}

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: EDITORIAL_TRANSITION,
  },
}

export const overlayBackdropVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: FAST_TRANSITION },
  exit: { opacity: 0, transition: { duration: 0.18 } },
}

export const modalPanelVariants = {
  initial: { opacity: 0, scale: 0.97, y: 10 },
  animate: { opacity: 1, scale: 1, y: 0, transition: MODAL_TRANSITION },
  exit: { opacity: 0, scale: 0.98, y: 8, transition: { duration: 0.18 } },
}

export const megaMenuVariants = {
  initial: { opacity: 0, y: -8 },
  animate: { opacity: 1, y: 0, transition: FAST_TRANSITION },
  exit: { opacity: 0, y: -6, transition: { duration: 0.16 } },
}

export const listItemVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: FAST_TRANSITION },
  exit: { opacity: 0, x: 14, transition: { duration: 0.16 } },
}
