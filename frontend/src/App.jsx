import React, { useState, useEffect } from 'react'
import QRCode from 'react-qr-code'
import VisitorForm from './components/VisitorForm'
import RepeatVisitorSection from './components/RepeatVisitorSection'
import SuccessMessage from './components/SuccessMessage'
import './App.css'

function App() {
  const [formSubmitted, setFormSubmitted] = useState(false)
  const [submissionData, setSubmissionData] = useState(null)
  const [showRepeatForm, setShowRepeatForm] = useState(false)
  const [viewMode, setViewMode] = useState('form') // 'form' or 'qr'

  useEffect(() => {
    // Check if user came from QR code
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('qr') === 'true') {
      setShowRepeatForm(true)
      setViewMode('form')
    }
  }, [])

  const handleFormSubmit = (data) => {
    setSubmissionData(data)
    setFormSubmitted(true)
  }

  const handleRepeatVisitor = (data) => {
    setSubmissionData(data)
    setFormSubmitted(true)
  }

  const resetForm = () => {
    setFormSubmitted(false)
    setSubmissionData(null)
    setShowRepeatForm(false)
  }

  if (formSubmitted) {
    return <SuccessMessage data={submissionData} onReset={resetForm} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-luxury-50 via-white to-cream-50 relative overflow-hidden">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0">
        {/* Geometric Pattern */}
        <div className="absolute inset-0 opacity-5"
             style={{
               backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.08'%3E%3Ccircle cx='40' cy='40' r='1'/%3E%3Ccircle cx='20' cy='20' r='0.5'/%3E%3Ccircle cx='60' cy='60' r='0.5'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
               backgroundSize: '80px 80px'
             }}>
        </div>

        {/* Gradient Orbs */}
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-gradient-to-br from-gold-300/30 to-gold-600/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-gradient-to-br from-cpp-300/30 to-cpp-600/30 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-luxury-200/20 to-luxury-400/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {/* Toggle Controls */}
          <div className="flex justify-center mb-6">
            <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-lg">
              <div className="flex space-x-2">
                <button
                  onClick={() => setViewMode('form')}
                  className={`px-6 py-3 rounded-xl transition-all duration-300 font-medium text-sm ${
                    viewMode === 'form'
                      ? 'text-white shadow-lg'
                      : 'text-luxury-600 hover:bg-white/20'
                  }`}
                  style={viewMode === 'form' ? {
                    background: 'linear-gradient(to right, rgba(220, 203, 188, 1), rgba(196, 174, 158, 1), rgba(155, 133, 117, 1))'
                  } : {}}
                >
                  SIGN-IN FORM
                </button>
                <button
                  onClick={() => setViewMode('qr')}
                  className={`px-6 py-3 rounded-xl transition-all duration-300 font-medium text-sm ${
                    viewMode === 'qr'
                      ? 'text-white shadow-lg'
                      : 'text-luxury-600 hover:bg-white/20'
                  }`}
                  style={viewMode === 'qr' ? {
                    background: 'linear-gradient(to right, rgba(220, 203, 188, 1), rgba(196, 174, 158, 1), rgba(155, 133, 117, 1))'
                  } : {}}
                >
                  QR CODE
                </button>
              </div>
            </div>
          </div>

          {/* Main Glass Card */}
          <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-3xl shadow-2xl overflow-hidden animate-fade-in">

            {/* Header Section */}
            <div className="text-center py-12 px-8 bg-gradient-to-br from-white/60 via-gold-50/30 to-cpp-50/30 backdrop-blur-xl">
              {/* Logo */}
              <div className="mb-8">
                <div className="relative mb-6">

                  <h1 className="font-serif text-4xl md:text-5xl font-semibold text-luxury-800 mb-3 tracking-wide relative z-10">
                    CPP
                  </h1>
                  {/* Subtle glow effect */}
                  <div className="absolute inset-0 font-serif text-4xl md:text-5xl font-semibold cpp-gradient-text blur-sm opacity-30 z-0">
                    CPP
                  </div>
                </div>
                <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-cpp-400 to-transparent mx-auto mb-4"></div>
                <p className="font-script text-2xl cpp-gradient-text">Cape Property Pros</p>
              </div>

              {/* Welcome Message */}
              <div className="space-y-4">
                <h2 className="font-serif text-3xl md:text-4xl font-medium text-luxury-700">
                  Welcome
                </h2>
                <p className="text-luxury-600 text-lg font-light max-w-md mx-auto leading-relaxed">
                  Please sign in to begin your <span className="cpp-gradient-text">personalized luxury</span> experience
                </p>
              </div>
            </div>

            {/* Content Section */}
            <div className="px-8 pb-8 bg-white/10 backdrop-blur-sm">
              {viewMode === 'form' ? (
                // Form View
                !showRepeatForm ? (
                  <>
                    <VisitorForm onSubmit={handleFormSubmit} />
                    <RepeatVisitorSection onShowRepeatForm={() => setShowRepeatForm(true)} />
                  </>
                ) : (
                  <RepeatVisitorSection
                    isExpanded={true}
                    onSubmit={handleRepeatVisitor}
                    onBack={() => setShowRepeatForm(false)}
                  />
                )
              ) : (
                // QR Code Only View
                <div className="py-12 text-center space-y-8">
                  <div>
                    <h3 className="font-serif text-3xl font-medium text-luxury-700 mb-4">
                      Quick Access
                    </h3>
                    <p className="text-luxury-600 text-lg font-light max-w-md mx-auto leading-relaxed">
                      Scan the QR code below for instant <span className="cpp-gradient-text">luxury access</span>
                    </p>
                  </div>

                  <div className="flex justify-center">
                    <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl border border-white/50 shadow-xl">
                      <QRCode
                        value={`${window.location.origin}/quick-access`}
                        size={192}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        fgColor="rgba(155, 133, 117, 1)"
                        bgColor="rgba(255, 255, 255, 0.95)"
                        level="M"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-luxury-500 text-sm font-light">
                      Position your camera over the QR code to scan
                    </p>
                    <div className="flex justify-center">
                      <div className="bg-white/30 backdrop-blur-xl border border-white/40 rounded-xl px-6 py-3">
                        <p className="text-luxury-600 text-xs font-light">
                          ✨ Instant luxury experience access
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Privacy Disclaimer */}
            <div className="px-8 pb-8 bg-white/5 backdrop-blur-sm">
              <div className="bg-white/30 backdrop-blur-xl border border-white/40 rounded-2xl p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 mt-1">
                    <div className="bg-cpp-100/50 p-2 rounded-full backdrop-blur-sm">
                      <svg className="w-5 h-5 text-cpp-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 616 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-medium text-luxury-700 mb-3">
                      <span className="cpp-gradient-text">Privacy</span> Commitment
                    </h4>
                    <p className="text-sm text-luxury-600 leading-relaxed">
                      We respect your privacy and maintain the highest standards of confidentiality.
                      Your information is never shared with third parties or sold. This data is collected
                      solely for visitor organization and experience enhancement. We do not retain business cards.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>


          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-luxury-500 text-sm font-light">
              Crafting <span className="font-script text-lg cpp-gradient-text">Personalized Luxury</span> Since 2020
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App