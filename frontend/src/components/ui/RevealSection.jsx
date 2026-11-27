import { motion } from 'motion/react'
import { fadeUpVariants } from '../../motion/variants'
import { cn } from '../../utils/cn'

const MOTION_ELEMENTS = {
  section: motion.section,
  div: motion.div,
  article: motion.article,
}

/**
 * Scroll-triggered reveal container powered by Motion for React.
 * Uses GPU-friendly transform/opacity and respects MotionConfig reducedMotion.
 */
export function RevealSection({
  as = 'section',
  className = '',
  children,
  ...props
}) {
  const MotionTag = MOTION_ELEMENTS[as] || motion.section

  return (
    <MotionTag
      variants={fadeUpVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className={cn(className)}
      {...props}
    >
      {children}
    </MotionTag>
  )
}
