import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import QRCode from 'react-qr-code'
import axios from 'axios'

const RepeatVisitorSection = ({ onShowRepeatForm, isExpanded = false, onSubmit, onBack }) => {
  const [showQRScanner, setShowQRScanner] = useState(false)
  const [qrValue, setQRValue] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm()

  const handleQRScan = async (token) => {
    setIsSubmitting(true)
    setError('')

    try {
      const response = await axios.get(`/api/visitors/qr/${token}`)
      if (response.data.visitor) {
        const visitResponse = await axios.post('/api/visits', {
          visitorId: response.data.visitor.id,
          isRepeatVisit: true
        })
        onSubmit(visitResponse.data)
      }
    } catch (error) {
      setError('Invalid QR code or visitor not found')
    } finally {
      setIsSubmitting(false)
    }
  }

  const onQuickSignIn = async (data) => {
    setIsSubmitting(true)
    setError('')

    try {
      const response = await axios.post('/api/visitors/quick-signin', data)
      onSubmit(response.data)
    } catch (error) {
      setError(error.response?.data?.message || 'Visitor not found. Please use the full form.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isExpanded) {
    return (
      <div className="mt-12 pt-8 border-t border-gray-200">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-light text-gray-800 tracking-wide">
              RETURNING GUEST?
            </h3>
            <p className="text-gray-600 font-light text-sm">
              Quick access for previous visitors
            </p>
          </div>

          <button
            type="button"
            onClick={onShowRepeatForm}
            className="btn-secondary max-w-sm mx-auto"
          >
            QUICK SIGN-IN
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="text-gray-600 hover:text-gray-700 flex items-center font-light transition-colors duration-300"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Return to Full Form
        </button>
      )}

      <div className="text-center space-y-3">
        <h3 className="text-2xl font-light text-gray-800 tracking-wide">
          WELCOME BACK
        </h3>
        <p className="text-gray-600 font-light">
          Quick access for our returning guests
        </p>
      </div>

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

      {/* QR Code Section */}
      <div className="cpp-section">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 rounded-full" style={{ background: 'linear-gradient(to right, rgba(220, 203, 188, 0.2), rgba(196, 174, 158, 0.2), rgba(155, 133, 117, 0.2))' }}>
              <svg className="w-8 h-8" style={{ color: 'rgba(155, 133, 117, 1)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12h-4.01M12 12V8m0 0V4m0 0H8m4 0h4m0 0V8M12 4h4m-4 0h-4" />
              </svg>
            </div>
          </div>
          <h4 className="text-lg font-light text-gray-800 mb-2 tracking-wide">
            QR CODE ACCESS
          </h4>
          <p className="text-gray-600 font-light text-sm">
            Scan your personal code for instant access
          </p>
        </div>

        {!showQRScanner ? (
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowQRScanner(true)}
              className="btn-primary max-w-xs mx-auto"
            >
              OPEN QR SCANNER
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <input
              type="text"
              placeholder="Enter QR code or paste QR data here"
              className="form-input"
              value={qrValue}
              onChange={(e) => setQRValue(e.target.value)}
            />
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => handleQRScan(qrValue)}
                disabled={!qrValue || isSubmitting}
                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'PROCESSING...' : 'ACCESS WITH QR'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowQRScanner(false)
                  setQRValue('')
                }}
                className="btn-secondary px-6"
              >
                CANCEL
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Form Section */}
      <div className="cpp-section">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 rounded-full" style={{ background: 'linear-gradient(to right, rgba(220, 203, 188, 0.2), rgba(196, 174, 158, 0.2), rgba(155, 133, 117, 0.2))' }}>
              <svg className="w-8 h-8" style={{ color: 'rgba(155, 133, 117, 1)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>
          <h4 className="text-lg font-light text-gray-800 mb-2 tracking-wide">
            QUICK VERIFICATION
          </h4>
          <p className="text-gray-600 font-light text-sm">
            Verify your identity for seamless access
          </p>
        </div>

        <form onSubmit={handleSubmit(onQuickSignIn)} className="space-y-6">
          <div className="form-group">
            <label className="form-label">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              className={`form-input ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
              placeholder="Enter your email"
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

          <div className="form-group">
            <label className="form-label">
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={`form-input ${errors.lastName ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
              placeholder="Enter your last name"
              {...register('lastName', {
                required: 'Last name is required'
              })}
            />
            {errors.lastName && (
              <p className="text-red-500 text-sm mt-2 font-light">{errors.lastName.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-4 text-base font-medium tracking-wide"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                <span>VERIFYING...</span>
              </div>
            ) : (
              'QUICK ACCESS'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default RepeatVisitorSection