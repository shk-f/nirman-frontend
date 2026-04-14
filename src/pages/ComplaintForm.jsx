import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, MapPin, FileText, Trash2, Check, AlertCircle, Phone, Mail, Globe } from 'lucide-react'
import PageLayout from '../components/PageLayout'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Select from '../components/ui/Select'
import { useComplaints } from '../hooks/useComplaints'
import { useUser } from '../context/UserContext'
import { calculatePriority, getPriorityBadge } from '../utils/priorityCalculation'

export default function ComplaintForm() {
  const navigate = useNavigate()
  const { createComplaint, loading: apiLoading } = useComplaints()
  const { user } = useUser()

  const [step, setStep] = useState(1)
  const [source, setSource] = useState('web') // web, mobile, twitter, facebook
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [uploadedFile, setUploadedFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [errors, setErrors] = useState({})
  const [successData, setSuccessData] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    pinCode: '',
    location: '',
    locationType: 'manual',
    citizenName: '',
    citizenEmail: '',
    citizenPhone: '',
  })

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        citizenName: prev.citizenName || user.name || '',
        citizenEmail: prev.citizenEmail || user.email || '',
      }))
    }
  }, [user])

  const sources = [
    { id: 'web', name: 'Web Portal', icon: Globe, color: 'from-blue-500 to-blue-600' },
    { id: 'mobile', name: 'Mobile App', icon: Phone, color: 'from-purple-500 to-purple-600' },
    { id: 'twitter', name: 'Twitter', icon: () => <span className="text-lg">𝕏</span>, color: 'from-slate-700 to-slate-800' },
    { id: 'facebook', name: 'Facebook', icon: () => <span className="text-lg">f</span>, color: 'from-blue-600 to-blue-700' },
  ]

  const categories = [
    { value: 'road', label: '🛣️ Road & Infrastructure' },
    { value: 'water', label: '💧 Water Supply' },
    { value: 'electricity', label: '⚡ Electricity' },
    { value: 'sanitation', label: '🧹 Sanitation' },
    { value: 'traffic', label: '🚗 Traffic' },
    { value: 'safety', label: '🚨 Public Safety' },
    { value: 'other', label: '📋 Other' },
  ]

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleSelectChange = (value) => {
    setFormData(prev => ({ ...prev, category: value }))
    if (errors.category) {
      setErrors(prev => ({ ...prev, category: '' }))
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const files = e.dataTransfer.files
    if (files && files[0]) {
      processFile(files[0])
    }
  }

  const handleFileInput = (e) => {
    const files = e.target.files
    if (files && files[0]) {
      processFile(files[0])
    }
  }

  const processFile = (file) => {
    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
      setUploadedFile({
        name: file.name,
        size: (file.size / 1024).toFixed(2),
        type: file.type,
      })
    } else {
      alert('Please upload an image or PDF file')
    }
  }

  const validateStep = () => {
    const newErrors = {}

    if (step === 1) {
      if (!formData.title.trim()) newErrors.title = 'Title is required'
      if (formData.title.length < 10) newErrors.title = 'Title must be at least 10 characters'
      if (!formData.description.trim()) newErrors.description = 'Description is required'
      if (formData.description.length < 20) newErrors.description = 'Description must be at least 20 characters'
      if (!formData.category) newErrors.category = 'Category is required'
    } else if (step === 2) {
      if (formData.locationType === 'pin' && !formData.pinCode) {
        newErrors.pinCode = 'PIN code is required'
      } else if (formData.locationType === 'manual' && !formData.location) {
        newErrors.location = 'Location is required'
      }
    } else if (step === 3) {
      if (!formData.citizenName) newErrors.citizenName = 'Name is required'
      if (!formData.citizenEmail) newErrors.citizenEmail = 'Email is required'
      if (!formData.citizenPhone) newErrors.citizenPhone = 'Phone number is required'
      if (formData.citizenPhone.length < 10) newErrors.citizenPhone = 'Phone must be at least 10 digits'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep()) {
      setStep(prevStep => Math.min(prevStep + 1, 4))
    }
  }

  const handleBack = () => {
    setStep(prevStep => Math.max(prevStep - 1, 1))
  }

  const handleSubmit = async (e) => {
    if (e?.preventDefault) {
      e.preventDefault()
    }
    if (!validateStep()) return

    setIsLoading(true)
    try {
      const priority = calculatePriority(formData)
      const complaintData = {
        ...formData,
        citizenName: user?.name || formData.citizenName,
        citizenEmail: user?.email || formData.citizenEmail,
        source,
        priority,
        attachments: uploadedFile ? [uploadedFile.name] : [],
      }

      const result = await createComplaint(complaintData)
      if (result) {
        setSuccessData(result)
        setIsSuccess(true)
        setTimeout(() => {
          navigate('/user-dashboard')
        }, 3000)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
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
          className="w-full max-w-2xl"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">Citizen workspace</p>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Add Complaint</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/complaint')}
                className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                Add Complaint
              </button>
              <button
                type="button"
                onClick={() => navigate('/user-dashboard')}
                className="rounded-2xl border border-transparent bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700"
              >
                View Complaints
              </button>
            </div>
          </div>

          {/* Source Selection - Step 0 */}
          {step === 0 && (
            <Card className="p-8 md:p-10">
              <motion.div variants={itemVariants} className="mb-8">
                <h2 className="text-3xl font-bold text-center mb-2">File a Complaint</h2>
                <p className="text-center text-slate-600 dark:text-slate-400">
                  Choose how you want to file your complaint
                </p>
              </motion.div>

              <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4 mb-6">
                {sources.map(s => {
                  const Icon = s.icon
                  return (
                    <motion.button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSource(s.id)
                        setStep(1)
                      }}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        source === s.id
                          ? `border-blue-500 bg-gradient-to-br ${s.color} text-white`
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Icon className="h-6 w-6 mx-auto mb-2" />
                      <p className="text-sm font-semibold">{s.name}</p>
                    </motion.button>
                  )
                })}
              </motion.div>
            </Card>
          )}

          {/* Main Form Steps */}
          {step > 0 && !isSuccess && (
            <Card className="p-8 md:p-10 pb-28 relative">
              {/* Progress indicator */}
              <motion.div variants={itemVariants} className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-3xl font-bold">File a Complaint</h2>
                  <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                    Step {step} of 4
                  </span>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map(i => (
                    <motion.div
                      key={i}
                      className={`flex-1 h-2 rounded-full transition-colors ${
                        step >= i
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-500'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: i * 0.1 }}
                    />
                  ))}
                </div>
              </motion.div>

              {/* Form Steps */}
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.form
                    key="step1"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    {/* Source Badge */}
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                      <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                        📤 Filing via: {sources.find(s => s.id === source)?.name}
                      </p>
                    </div>

                    <div>
                      <Input
                        label="Complaint Title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Brief title of your complaint"
                        error={errors.title}
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        {formData.title.length}/100 characters
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        Description
                      </label>
                      <motion.textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Provide detailed information about your complaint..."
                        className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 resize-none"
                        rows="6"
                        whileFocus={{ scale: 1.02 }}
                      />
                      {errors.description && (
                        <p className="text-sm text-red-500 mt-1">{errors.description}</p>
                      )}
                      <p className="text-xs text-slate-500 mt-1">
                        {formData.description.length}/2000 characters
                      </p>
                    </div>

                    <Select
                      label="Category"
                      options={categories}
                      value={formData.category}
                      onChange={handleSelectChange}
                      error={errors.category}
                    />

                    {/* Priority Preview */}
                    {formData.category && formData.title && formData.description && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800"
                      >
                        <p className="text-sm text-amber-900 dark:text-amber-100">
                          <span className="font-semibold">📊 Predicted Priority:</span> {getPriorityBadge(calculatePriority(formData))} {calculatePriority(formData).toUpperCase()}
                        </p>
                      </motion.div>
                    )}

                    <motion.div variants={itemVariants}>
                      <Button
                        type="button"
                        onClick={handleNext}
                        size="md"
                        className="w-full"
                      >
                        Next: Location
                      </Button>
                    </motion.div>
                  </motion.form>
                )}

                {step === 2 && (
                  <motion.form
                    key="step2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
                        How would you like to specify location?
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { type: 'pin', label: 'PIN Code', icon: '📍' },
                          { type: 'auto', label: 'Auto-Detect', icon: '🛰️' },
                          { type: 'manual', label: 'Manual', icon: '✋' },
                        ].map(option => (
                          <motion.button
                            key={option.type}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, locationType: option.type }))}
                            className={`p-4 rounded-xl border-2 transition-all ${
                              formData.locationType === option.type
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <div className="text-2xl mb-2">{option.icon}</div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {option.label}
                            </p>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {formData.locationType === 'pin' && (
                      <Input
                        label="PIN Code"
                        name="pinCode"
                        value={formData.pinCode}
                        onChange={handleChange}
                        placeholder="Enter 6-digit PIN"
                        error={errors.pinCode}
                      />
                    )}

                    {formData.locationType === 'auto' && (
                      <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                        <p className="text-sm text-slate-900 dark:text-slate-100">
                          ✓ Location will be automatically detected using your GPS coordinates
                        </p>
                      </div>
                    )}

                    {formData.locationType === 'manual' && (
                      <Input
                        label="Location Address"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="Enter full address or landmark"
                        icon={MapPin}
                        error={errors.location}
                      />
                    )}

                    <div className="flex flex-col gap-4 md:flex-row">
                      <motion.div className="flex-1" variants={itemVariants}>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={handleBack}
                          size="md"
                          className="w-full"
                        >
                          Back
                        </Button>
                      </motion.div>
                      <motion.div className="flex-1" variants={itemVariants}>
                        <Button
                          type="button"
                          onClick={handleNext}
                          size="md"
                          className="w-full"
                          aria-label="Continue to your information"
                        >
                          Next: Your Info
                        </Button>
                      </motion.div>
                    </div>
                    <motion.div variants={itemVariants} className="mt-4">
                      <Button
                        type="button"
                        onClick={handleNext}
                        size="md"
                        className="w-full"
                        variant="primary"
                      >
                        Continue to Your Info
                      </Button>
                    </motion.div>
                  </motion.form>
                )}

                {step === 3 && (
                  <motion.form
                    key="step3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-blue-900 dark:text-blue-100">
                        <span className="font-semibold">ℹ️</span> Your information helps us track your complaint and send updates
                      </p>
                    </div>

                    <Input
                      label="Full Name"
                      name="citizenName"
                      value={formData.citizenName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      error={errors.citizenName}
                    />

                    <Input
                      label="Email Address"
                      name="citizenEmail"
                      type="email"
                      value={formData.citizenEmail}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      icon={Mail}
                      error={errors.citizenEmail}
                    />

                    <Input
                      label="Phone Number"
                      name="citizenPhone"
                      value={formData.citizenPhone}
                      onChange={handleChange}
                      placeholder="+91 9876543210"
                      icon={Phone}
                      error={errors.citizenPhone}
                    />

                    <div className="flex flex-col gap-4 md:flex-row">
                      <motion.div className="flex-1" variants={itemVariants}>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={handleBack}
                          size="md"
                          className="w-full"
                        >
                          Back
                        </Button>
                      </motion.div>
                      <motion.div className="flex-1" variants={itemVariants}>
                        <Button
                          type="button"
                          onClick={handleNext}
                          size="md"
                          className="w-full"
                        >
                          Next: Attachments
                        </Button>
                      </motion.div>
                    </div>
                    <motion.div variants={itemVariants} className="mt-4">
                      <Button
                        type="button"
                        onClick={handleNext}
                        size="md"
                        className="w-full"
                        variant="primary"
                        aria-label="Continue to attachments"
                      >
                        Continue to Attachments
                      </Button>
                    </motion.div>
                  </motion.form>
                )}

                {step === 4 && (
                  <motion.form
                    key="step4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={handleSubmit}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
                        Attachments (Optional)
                      </label>
                      <motion.div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        className={`relative rounded-xl border-2 border-dashed transition-colors p-8 text-center cursor-pointer ${
                          dragActive
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                        whileHover={{ scale: 1.02 }}
                      >
                        <input
                          type="file"
                          onChange={handleFileInput}
                          accept="image/*,.pdf"
                          className="hidden"
                          id="file-upload"
                        />
                        <label htmlFor="file-upload" className="cursor-pointer">
                          <Upload className="h-12 w-12 text-blue-500 mx-auto mb-2" />
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            Drag and drop your files
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            or click to browse
                          </p>
                          <p className="text-xs text-slate-500 mt-2">
                            Supported: Images, PDF (Max 5MB)
                          </p>
                        </label>
                      </motion.div>
                    </div>

                    {uploadedFile && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-green-600" />
                          <div className="text-left">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {uploadedFile.name}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {uploadedFile.size} KB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setUploadedFile(null)}
                          className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-5 w-5 text-red-500" />
                        </button>
                      </motion.div>
                    )}

                    <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                        Summary
                      </h4>
                      <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                        <li>✓ Title: {formData.title}</li>
                        <li>✓ Category: {categories.find(c => c.value === formData.category)?.label}</li>
                        <li>
                          ✓ Location: {
                            formData.locationType === 'pin'
                              ? `PIN: ${formData.pinCode}`
                              : formData.locationType === 'auto'
                              ? 'Auto-detected'
                              : formData.location
                          }
                        </li>
                        <li>✓ Name: {formData.citizenName}</li>
                        {uploadedFile && <li>✓ Attachment: {uploadedFile.name}</li>}
                      </ul>
                    </div>

                    <div className="flex flex-col gap-4 md:flex-row">
                      <motion.div className="flex-1" variants={itemVariants}>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={handleBack}
                          size="md"
                          className="w-full"
                        >
                          Back
                        </Button>
                      </motion.div>
                      <motion.div className="flex-1" variants={itemVariants}>
                        <Button
                          type="submit"
                          size="md"
                          className="w-full"
                          isLoading={isLoading || apiLoading}
                        >
                          Submit Complaint
                        </Button>
                      </motion.div>
                    </div>
                    <motion.div variants={itemVariants} className="mt-4">
                      <Button
                        type="submit"
                        size="md"
                        className="w-full"
                        variant="primary"
                        isLoading={isLoading || apiLoading}
                        aria-label="Submit complaint"
                      >
                        Submit Complaint
                      </Button>
                    </motion.div>
                  </motion.form>
                )}
              </AnimatePresence>

              <div className="sticky bottom-0 left-0 z-20 bg-white/90 dark:bg-slate-950/90 border-t border-slate-200 dark:border-slate-700 backdrop-blur-xl p-4 mt-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Step {step} of 4
                  </p>
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4 w-full md:w-auto">
                    {(step === 2 || step === 3 || step === 4) && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleBack}
                        size="md"
                        className="w-full md:w-auto"
                      >
                        Back
                      </Button>
                    )}
                    <Button
                      type="button"
                      onClick={step === 4 ? handleSubmit : handleNext}
                      size="md"
                      className="w-full md:w-auto"
                      isLoading={step === 4 ? (isLoading || apiLoading) : false}
                    >
                      {step === 1 && 'Next: Location'}
                      {step === 2 && 'Next: Your Info'}
                      {step === 3 && 'Next: Attachments'}
                      {step === 4 && 'Submit Complaint'}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Success Screen */}
          {isSuccess && successData && (
            <Card className="p-8 md:p-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5 }}
                  className="mb-6 flex justify-center"
                >
                  <div className="p-6 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20">
                    <Check className="h-16 w-16 text-green-500" />
                  </div>
                </motion.div>
                <h3 className="text-3xl font-bold mb-3">Complaint Submitted!</h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  Your complaint has been successfully filed. You will receive updates via email and SMS.
                </p>
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 mb-6">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Complaint ID: <span className="text-blue-600 dark:text-blue-400 font-mono text-lg">{successData.id}</span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                    Priority: {getPriorityBadge(successData.priority)} {successData.priority.toUpperCase()}
                  </p>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                  Redirecting to your dashboard in 3 seconds...
                </p>
              </motion.div>
            </Card>
          )}
        </motion.div>
      </div>
    </PageLayout>
  )
}
