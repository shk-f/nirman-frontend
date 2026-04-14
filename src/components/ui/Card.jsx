import React from 'react'
import { motion } from 'framer-motion'

export default function Card({
  children,
  className = '',
  interactive = false,
  ...props
}) {
  const motionProps = interactive
    ? {
        whileHover: { scale: 1.02, y: -4 },
        whileTap: { scale: 0.98 },
        transition: { duration: 0.3 },
      }
    : {}

  return (
    <motion.div
      className={`relative rounded-2xl backdrop-blur-xl ${
        interactive ? 'cursor-pointer' : ''
      } bg-white/80 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-700/50 shadow-xl dark:shadow-2xl ${className}`}
      {...motionProps}
      {...props}
    >
      {children}
    </motion.div>
  )
}
