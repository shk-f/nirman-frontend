import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import PageLayout from '../components/PageLayout'
import Button from '../components/ui/Button'

export default function Welcome() {
  const navigate = useNavigate()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  return (
    <PageLayout showNav={false}>
      <div className="min-h-screen w-full flex items-center justify-center px-4">
        <motion.div
          className="text-center max-w-2xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Logo/Icon */}
          <motion.div
            variants={itemVariants}
            className="mb-8 flex justify-center"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="p-6 rounded-2xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-xl border border-blue-400/30"
            >
              <Sparkles className="h-16 w-16 text-blue-500" />
            </motion.div>
          </motion.div>

          {/* Title */}
          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-7xl font-bold mb-6 leading-tight bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent"
          >
            GrievanceFlow
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={itemVariants}
            className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-12 leading-relaxed"
          >
            Intelligent Public Grievance Resolution
          </motion.p>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-400 mb-12 max-w-xl mx-auto"
          >
            Aggregate complaints from multiple sources, automatically prioritize them, and track resolutions with complete transparency.
          </motion.p>

          {/* CTA Button */}
          <motion.div
            variants={itemVariants}
            className="flex gap-4 justify-center"
          >
            <Button
              size="lg"
              onClick={() => navigate('/role-selection')}
              className="relative group"
            >
              Get Started
              <motion.div
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 group-hover:from-blue-500/30 group-hover:to-cyan-500/30"
                animate={{
                  borderRadius: ['12px', '12px', '12px', '12px'],
                }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            </Button>
          </motion.div>

          {/* Features Preview */}
          <motion.div
            variants={itemVariants}
            className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              { title: 'Multi-Source', desc: 'Web, Mobile, Social Media' },
              { title: 'Smart Categorization', desc: 'Auto-categorized complaints' },
              { title: 'Transparent Tracking', desc: 'Real-time resolution updates' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                className="p-4 rounded-xl bg-white/5 dark:bg-slate-800/20 backdrop-blur-sm border border-slate-200/10 dark:border-slate-700/30"
                whileHover={{ scale: 1.05, y: -4 }}
              >
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </PageLayout>
  )
}
