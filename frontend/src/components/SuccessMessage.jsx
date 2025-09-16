import React, { useState, useEffect } from 'react'
import QRCode from 'react-qr-code'

const SuccessMessage = ({ data, onReset }) => {
  const [showQR, setShowQR] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShowQR(true), 2000)
    return () => clearTimeout(timer)
  }, [])

  const getSuccessMessage = () => {
    if (data.visitor) {
      const { role, appointmentBooked } = data.visitor

      switch (role) {
        case 'gc':
        case 'subcontractor':
          return {
            title: 'WELCOME BACK, PROFESSIONAL',
            message: 'Thank you for your continued partnership with CPP.',
            subtitle: 'Our team has been notified of your visit.',
            icon: '🔧'
          }
        case 'architect':
        case 'interior_designer':
          return {
            title: 'WELCOME, DESIGN PROFESSIONAL',
            message: 'We\'ve curated exclusive resources for your creative journey.',
            subtitle: 'Check your inbox for design inspiration and material collections.',
            icon: '🎨'
          }
        case 'homeowner':
          if (appointmentBooked === 'true' || appointmentBooked === true) {
            return {
              title: 'YOUR EXPERIENCE AWAITS',
              message: 'Your personalized design consultation has been confirmed.',
              subtitle: 'We\'ve sent you detailed preparation guidelines and what to expect.',
              icon: '🏠'
            }
          } else {
            return {
              title: 'WELCOME TO CPP',
              message: 'Discover the art of personalized luxury design.',
              subtitle: 'Our design consultants are available to guide your exploration.',
              icon: '✨'
            }
          }
        case 'sales_rep':
          return {
            title: 'WELCOME TO CPP',
            message: 'Your visit has been registered with our team.',
            subtitle: 'Thank you for your partnership.',
            icon: '💼'
          }
        default:
          return {
            title: 'EXPERIENCE CONFIRMED',
            message: 'Welcome to Cape Property Pros.',
            subtitle: 'Your journey begins now.',
            icon: '🌟'
          }
      }
    }

    return {
      title: 'EXPERIENCE CONFIRMED',
      message: 'Welcome to Cape Property Pros.',
      subtitle: 'Your journey begins now.',
      icon: '🌟'
    }
  }

  const { title, message, subtitle, icon } = getSuccessMessage()

  return (
    <div className="min-h-screen bg-white">
      <div className="relative h-screen">
        {/* Background */}
        <div className="absolute inset-0">
          <div
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='1200' height='800' viewBox='0 0 1200 800' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='1200' height='800' fill='%23f8f9fa'/%3E%3Cg fill='%23e5e7eb' opacity='0.3'%3E%3Cpath d='M0 400 Q300 200 600 400 T1200 400 V800 H0 Z'/%3E%3C/g%3E%3C/svg%3E")`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-white/60"></div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-center h-full px-4">
          <div className="w-full max-w-2xl">
            <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-2xl border border-gray-100 overflow-hidden">

              {/* Success Header */}
              <div className="text-center py-16 px-8" style={{ background: 'linear-gradient(to right, rgba(220, 203, 188, 1), rgba(196, 174, 158, 1), rgba(155, 133, 117, 1))' }}>
                <div className="mb-8">
                  {/* Success Icon */}
                  <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                  </div>

                  <div className="text-4xl mb-4">{icon}</div>
                  <h2 className="text-4xl md:text-5xl font-light text-white mb-4 tracking-wide">
                    {title}
                  </h2>
                  <p className="text-white/90 text-lg font-light max-w-md mx-auto leading-relaxed mb-2">
                    {message}
                  </p>
                  {subtitle && (
                    <p className="text-white/80 text-sm font-light max-w-lg mx-auto">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-8 py-12 bg-white">
                {/* QR Code for Future Visits */}
                {showQR && data.qrToken && (
                  <div className="cpp-section mb-8 text-center">
                    <h3 className="text-lg font-light text-gray-800 mb-4 tracking-wide">
                      YOUR PERSONAL <span className="cpp-gradient-text">ACCESS CODE</span>
                    </h3>
                    <p className="text-gray-600 font-light text-sm mb-6">
                      Save this QR code for instant access on future visits
                    </p>

                    <div className="bg-white border border-gray-200 p-6 rounded-lg inline-block shadow-sm">
                      <QRCode
                        value={data.qrToken}
                        size={180}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        fgColor="#404040"
                        bgColor="#ffffff"
                      />
                    </div>

                    <p className="text-gray-500 text-xs mt-4 font-light">
                      Screenshot or print this code for convenient future access
                    </p>
                  </div>
                )}

                {/* Visit Summary */}
                {data.visitor && (
                  <div className="border border-gray-200 rounded-lg p-6 mb-8 bg-gray-50">
                    <h4 className="text-lg font-light text-gray-800 mb-4 text-center tracking-wide">
                      VISIT SUMMARY
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-500 font-light tracking-wide">GUEST:</span>
                          <span className="text-gray-700 font-medium">
                            {data.visitor.firstName} {data.visitor.lastName}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500 font-light tracking-wide">ROLE:</span>
                          <span className="text-gray-700 uppercase tracking-wide">
                            {data.visitor.role.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-500 font-light tracking-wide">TIME:</span>
                          <span className="text-gray-700">{new Date().toLocaleTimeString()}</span>
                        </div>
                        {data.visitor.address && (
                          <div className="flex justify-between">
                            <span className="text-gray-500 font-light tracking-wide">LOCATION:</span>
                            <span className="text-gray-700">{data.visitor.address}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <div className="space-y-6">
                  <button
                    onClick={onReset}
                    className="btn-secondary w-full py-4 text-base font-medium tracking-wide"
                  >
                    WELCOME ANOTHER GUEST
                  </button>

                  <div className="text-center">
                    <p className="text-gray-400 text-xs font-light tracking-wide">
                      AUTOMATIC REFRESH IN 30 SECONDS
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SuccessMessage