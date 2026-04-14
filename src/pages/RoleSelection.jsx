import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, Shield } from 'lucide-react'
import PageLayout from '../components/PageLayout'
import Card from '../components/ui/Card'

export default function RoleSelection() {
  const navigate = useNavigate()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  }

  const roles = [
    {
      id: 'user',
      title: 'Citizen',
      description: 'File complaints, track status, and stay informed about resolutions',
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      path: '/user-auth',
    },
    {
      id: 'admin',
      title: 'Administrator',
      description: 'Manage complaints, assign priorities, and ensure timely resolutions',
      icon: Shield,
      color: 'from-purple-500 to-pink-500',
      path: '/admin-auth',
    },
  ]

  return (
    <PageLayout>
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12">
        <motion.div
          className="max-w-4xl w-full"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Heading */}
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Who are you?</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Choose your role to proceed
            </p>
          </motion.div>

          {/* Role Cards */}
          <div className="grid md:grid-cols-2 gap-8">
            {roles.map((role) => {
              const Icon = role.icon
              return (
                <motion.div
                  key={role.id}
                  variants={itemVariants}
                  onClick={() => navigate(role.path)}
                  className="group cursor-pointer"
                >
                  <Card
                    interactive
                    className="h-full p-8 md:p-10 flex flex-col items-center text-center"
                  >
                    {/* Icon Background */}
                    <motion.div
                      className={`mb-6 p-6 rounded-2xl bg-gradient-to-r ${role.color} shadow-lg`}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Icon className="h-12 w-12 text-white" />
                    </motion.div>

                    {/* Title */}
                    <h3 className="text-2xl md:text-3xl font-bold mb-3 text-slate-900 dark:text-slate-100">
                      {role.title}
                    </h3>

                    {/* Description */}
                    <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed flex-grow">
                      {role.description}
                    </p>

                    {/* Arrow */}
                    <motion.div
                      className="text-blue-500 dark:text-blue-400 font-semibold flex items-center gap-2"
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      Continue
                      <motion.span animate={{ x: [0, 4, 0] }}>→</motion.span>
                    </motion.div>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </PageLayout>
  )
}
