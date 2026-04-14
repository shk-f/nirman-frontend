import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Shield, AlertCircle, CheckCircle } from 'lucide-react'
import PageLayout from '../components/PageLayout'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { useUser } from '../context/UserContext'

export default function AdminAuth() {
  const navigate = useNavigate()
  const { login, isAuthenticated, error, clearError } = useUser()
  const [formData, setFormData] = useState({
    emailOrId: '',
    password: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin-dashboard')
    }
  }, [isAuthenticated, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
    if (error) {
      clearError()
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.emailOrId) newErrors.emailOrId = 'Email or Employee ID is required'
    if (!formData.password) newErrors.password = 'Password is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const result = await login(formData.emailOrId, formData.password)
      if (result.success) {
        setSuccessMessage('Login successful. Redirecting to admin dashboard...')
        setTimeout(() => {
          navigate('/admin-dashboard')
        }, 1000)
      } else {
        setErrors({ form: result.error })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  }

  return (
    <PageLayout>
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12">
        <motion.div
          className="w-full max-w-md"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <Card className="p-8 md:p-10 relative overflow-hidden">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold"
            >
              <Shield className="h-4 w-4" />
              Admin Portal
            </motion.div>

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 rounded-lg bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 flex items-center gap-3"
              >
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                <span className="text-sm font-semibold text-green-700 dark:text-green-300">{successMessage}</span>
              </motion.div>
            )}

            {(errors.form || error) && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 rounded-lg bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 flex items-center gap-3"
              >
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                <span className="text-sm font-semibold text-red-700 dark:text-red-300">{errors.form || error}</span>
              </motion.div>
            )}

            <motion.div variants={itemVariants} className="mb-8">
              <h2 className="text-3xl font-bold text-center mb-2">Admin Login</h2>
              <p className="text-center text-slate-600 dark:text-slate-400">Secure sign in for government grievance administrators.</p>
            </motion.div>

            <motion.form variants={itemVariants} onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Official Email or Employee ID"
                name="emailOrId"
                value={formData.emailOrId}
                onChange={handleChange}
                placeholder="admin@govt.in or ADM001"
                icon={Mail}
                error={errors.emailOrId}
              />
              <Input
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                icon={Lock}
                error={errors.password}
              />
              <Button type="submit" className="w-full" loading={isLoading}>
                Sign In
              </Button>
            </motion.form>

            <motion.p variants={itemVariants} className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
              Only verified administrative accounts may access this dashboard.
            </motion.p>
          </Card>
        </motion.div>
      </div>
    </PageLayout>
  )
}
