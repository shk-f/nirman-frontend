import React from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'

export default function AnimatedBackground() {
  const { isDark } = useTheme()

  const gradient = isDark
    ? 'linear-gradient(180deg, #020617 0%, #0f172a 35%, rgba(15, 23, 42, 0.92) 100%)'
    : 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 35%, rgba(241, 245, 249, 0.96) 100%)'

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <motion.div
        className="absolute inset-0"
        animate={{ background: [gradient, gradient] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />

      <motion.div
        className={`absolute rounded-full blur-[108px] opacity-20 ${isDark ? 'bg-sky-400/20' : 'bg-sky-500/15'}`}
        animate={{ x: [0, 120, -80, 0], y: [0, -80, 60, 0], scale: [1, 1.08, 0.95, 1] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: '520px', height: '520px', top: '8%', right: '10%' }}
      />

      <motion.div
        className={`absolute rounded-full blur-[88px] opacity-18 ${isDark ? 'bg-indigo-400/15' : 'bg-indigo-500/12'}`}
        animate={{ x: [0, -110, 70, 0], y: [0, 90, -70, 0], scale: [1, 0.95, 1.1, 1] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: '620px', height: '620px', bottom: '6%', left: '8%' }}
      />

      <motion.div
        className={`absolute rounded-full blur-[80px] opacity-12 ${isDark ? 'bg-emerald-400/15' : 'bg-emerald-500/10'}`}
        animate={{ x: [0, 80, -60, 0], y: [0, 40, -50, 0], scale: [1, 1.05, 0.98, 1] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: '520px', height: '520px', top: '40%', left: '55%', transform: 'translate(-50%, -50%)' }}
      />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.12),_transparent_20%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.08),_transparent_18%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[length:140px_140px] pointer-events-none" />
    </div>
  )
}
