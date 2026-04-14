import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useUser } from '../context/UserContext'
import AnimatedBackground from './AnimatedBackground'
import ThemeToggle from './ThemeToggle'
import Notifications from './Notifications'
import Button from './ui/Button'

export default function PageLayout({
  children,
  showNav = true,
}) {
  const { isAuthenticated, logout } = useUser()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }
  return (
    <div className="relative min-h-screen w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <AnimatedBackground />

      {showNav && (
        <nav className="relative z-50 flex justify-between items-center px-6 py-4 backdrop-blur-sm bg-white/10 dark:bg-slate-900/10 border-b border-slate-200/20 dark:border-slate-700/20">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent"
          >
            GrievanceFlow
          </motion.div>
          <div className="flex items-center gap-4">
            <Notifications />
            <ThemeToggle />
            {isAuthenticated && (
              <Button type="button" size="sm" variant="secondary" onClick={handleLogout}>
                Logout
              </Button>
            )}
          </div>
        </nav>
      )}

      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 flex-1"
      >
        {children}
      </motion.main>
    </div>
  )
}
