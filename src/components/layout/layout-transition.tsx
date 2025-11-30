import { cn } from '@/lib/utils'
import { motion } from 'motion/react'
import React from 'react'

const LayoutTransition = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  return (
    <motion.div
      initial={{ opacity: 0,  }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3}}
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}

export default LayoutTransition