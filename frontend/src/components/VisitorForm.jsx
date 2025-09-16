import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'

const VisitorForm = ({ onSubmit }) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm()

  const role = watch('role')

  const handleZipChange = async (e) => {
    const zipCode = e.target.value
    if (zipCode.length === 5) {
      try {
        const response = await fetch(`https://api.zippopotam.us/us/${zipCode}`)
        if (response.ok) {
          const data = await response.json()
          const address = `${data.places[0]['place name']}, ${data.places[0]['state abbreviation']}`
          setValue('address', address)
        }
      } catch (error) {
        console.log('ZIP lookup failed:', error)
      }
    }
  }

  const onFormSubmit = async (data) => {
    setIsSubmitting(true)
    setError('')

    try {
      const response = await axios.post('/api/visitors', data)
      onSubmit(response.data)
    } catch (error) {
      setError(error.response?.data?.message || 'An error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const roleOptions = [
    { value: '', label: 'Select your role' },
    { value: 'sales_rep', label: 'Sales Representative' },
    { value: 'homeowner', label: 'Homeowner' },
    { value: 'gc', label: 'General Contractor (GC)' },
    { value: 'subcontractor', label: 'Subcontractor' },
    { value: 'architect', label: 'Architect' },
    { value: 'interior_designer', label: 'Interior Designer' }
  ]

  return (
    <div className="space-y-8">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
        {/* Name Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="form-group">
            <label className="form-label">
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={`form-input ${errors.firstName ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
              placeholder="Enter first name"
              {...register('firstName', {
                required: 'First name is required',
                minLength: { value: 2, message: 'Must be at least 2 characters' }
              })}
            />
            {errors.firstName && (
              <p className="text-red-500 text-sm mt-2 font-light">{errors.firstName.message}</p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={`form-input ${errors.lastName ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
              placeholder="Enter last name"
              {...register('lastName', {
                required: 'Last name is required',
                minLength: { value: 2, message: 'Must be at least 2 characters' }
              })}
            />
            {errors.lastName && (
              <p className="text-red-500 text-sm mt-2 font-light">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        {/* Email */}
        <div className="form-group">
          <label className="form-label">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            className={`form-input ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
            placeholder="Enter email address"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            })}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-2 font-light">{errors.email.message}</p>
          )}
        </div>

        {/* Role */}
        <div className="form-group">
          <label className="form-label">
            Professional Role <span className="text-red-500">*</span>
          </label>
          <select
            className={`form-input ${errors.role ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
            {...register('role', { required: 'Please select your role' })}
          >
            {roleOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.role && (
            <p className="text-red-500 text-sm mt-2 font-light">{errors.role.message}</p>
          )}
        </div>

        {/* Location Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="form-group">
            <label className="form-label">ZIP Code</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter ZIP code"
              maxLength="5"
              {...register('zipCode', {
                pattern: {
                  value: /^\d{5}$/,
                  message: 'ZIP code must be 5 digits'
                }
              })}
              onChange={handleZipChange}
            />
            {errors.zipCode && (
              <p className="text-red-500 text-sm mt-2 font-light">{errors.zipCode.message}</p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              type="text"
              className="form-input"
              placeholder="Auto-populated from ZIP"
              {...register('address')}
            />
          </div>
        </div>

        {/* Appointment Booking for Homeowners */}
        {role === 'homeowner' && (
          <div className="cpp-section border-l-4" style={{ borderLeftColor: 'rgba(220, 203, 188, 1)' }}>
            <div className="flex items-center mb-6">
              <div className="p-3 rounded-full mr-4" style={{ background: 'linear-gradient(to right, rgba(220, 203, 188, 0.2), rgba(196, 174, 158, 0.2), rgba(155, 133, 117, 0.2))' }}>
                <svg className="w-6 h-6" style={{ color: 'rgba(155, 133, 117, 1)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-light text-gray-800 mb-1 tracking-wide">
                  SCHEDULE YOUR <span className="cpp-gradient-text">EXPERIENCE</span>
                </h3>
                <p className="text-gray-600 text-sm font-light">Personalized design consultation</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="form-group">
                <label className="form-label">Would you like to book an appointment?</label>
                <select
                  className="form-input"
                  {...register('appointmentBooked')}
                >
                  <option value="false">Just browsing today</option>
                  <option value="true">Yes, schedule an appointment</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Experience Type</label>
                <select
                  className="form-input"
                  {...register('appointmentType')}
                >
                  <option value="">Select experience type</option>
                  <option value="showroom">Luxury Showroom Tour</option>
                  <option value="consultation">Private Design Consultation</option>
                  <option value="other">Bespoke Experience</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-4 text-base font-medium tracking-wide"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                <span>PROCESSING...</span>
              </div>
            ) : (
              'BEGIN EXPERIENCE'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default VisitorForm