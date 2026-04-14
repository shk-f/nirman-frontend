import React from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'

export default function AnimatedBackground() {
  const { isDark } = useTheme()

  const gradientVariants = {
    animate: {
      background: isDark 
        ? [
            'linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #334155 50%, #1e293b 75%, #0f172a 100%)',
            'linear-gradient(135deg, #1e293b 0%, #334155 25%, #475569 50%, #334155 75%, #1e293b 100%)',
            'linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #334155 50%, #1e293b 75%, #0f172a 100%)',
          ]
        : [
            'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%, #f8fafc 100%)',
            'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 25%, #94a3b8 50%, #cbd5e1 75%, #e2e8f0 100%)',
            'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%, #f8fafc 100%)',
          ],
      transition: {
        duration: 15,
        repeat: Infinity,
        ease: 'linear',
      },
    },
  }

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Main gradient background */}
      <motion.div
        className="absolute inset-0"
        variants={gradientVariants}
        initial="animate"
        animate="animate"
      />

      {/* Animated blobs */}
      <motion.div
        className={`absolute rounded-full blur-3xl opacity-30 ${
          isDark ? 'bg-blue-500' : 'bg-blue-300'
        }`}
        animate={{
          x: [0, 100, -50, 0],
          y: [0, -100, 50, 0],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          width: '400px',
          height: '400px',
          top: '10%',
          right: '10%',
        }}
      />

      <motion.div
        className={`absolute rounded-full blur-3xl opacity-20 ${
          isDark ? 'bg-cyan-500' : 'bg-cyan-300'
        }`}
        animate={{
          x: [0, -100, 50, 0],
          y: [0, 100, -50, 0],
          scale: [1, 0.9, 1.2, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          width: '500px',
          height: '500px',
          bottom: '10%',
          left: '10%',
        }}
      />

      <motion.div
        className={`absolute rounded-full blur-3xl opacity-25 ${
          isDark ? 'bg-purple-500' : 'bg-purple-300'
        }`}
        animate={{
          x: [0, 50, -100, 0],
          y: [0, 50, 100, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          width: '450px',
          height: '450px',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* Particle effects */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full ${
            isDark ? 'bg-blue-400/40' : 'bg-blue-400/30'
          }`}
          animate={{
            y: [Math.random() * 100, -100],
            x: [0, Math.sin(i) * 100, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 4 + Math.random() * 4,
            repeat: Infinity,
            delay: i * 0.2,
            ease: 'easeInOut',
          }}
          style={{
            width: '2px',
            height: '2px',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
        />
      ))}

      {/* Overlay for better text contrast */}
      <div className={`absolute inset-0 backdrop-blur-[1px] ${
        isDark 
          ? 'bg-slate-950/20' 
          : 'bg-white/5'
      }`} />
    </div>
  )
}
