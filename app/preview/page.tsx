'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Preview() {
  const router = useRouter()
  const [adData, setAdData] = useState<any>(null)
  const [isRegenerating, setIsRegenerating] = useState(false)

  useEffect(() => {
    const data = sessionStorage.getItem('generatedAd')
    if (data) {
      setAdData(JSON.parse(data))
    } else {
      router.push('/')
    }
  }, [router])

  const handleDownload = async () => {
    if (!adData?.imageUrl) return

    try {
      const response = await fetch(adData.imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `adgen-${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Download failed:', error)
      alert('Failed to download image. Please try again.')
    }
  }

  const handleRegenerate = () => {
    setIsRegenerating(true)
    setTimeout(() => {
      router.push('/')
    }, 500)
  }

  if (!adData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2 gradient-text">Your Ad is Ready!</h1>
        <p className="text-gray-600">Preview and download your generated ad</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Preview Section */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Preview</h2>
          <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center">
            <img
              src={adData.imageUrl}
              alt="Generated Ad"
              className="max-w-full h-auto rounded-lg shadow-lg"
            />
          </div>
        </div>

        {/* Details & Actions Section */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Ad Details</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-semibold text-gray-700">Prompt</label>
                <p className="text-gray-600 mt-1">{adData.prompt}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700">Size</label>
                  <p className="text-gray-600 mt-1">{adData.adSize}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">Style</label>
                  <p className="text-gray-600 mt-1 capitalize">{adData.adStyle}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold mb-4">Actions</h2>
            <div className="space-y-3">
              <button
                onClick={handleDownload}
                className="w-full btn-primary flex items-center justify-center"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Download PNG
              </button>

              <button
                onClick={handleRegenerate}
                disabled={isRegenerating}
                className="w-full btn-secondary flex items-center justify-center"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                {isRegenerating ? 'Redirecting...' : 'Create New Ad'}
              </button>

              <button
                onClick={() => router.push('/')}
                className="w-full text-gray-600 hover:text-primary font-medium py-2"
              >
                Back to Home
              </button>
            </div>
          </div>

          <div className="card bg-gradient-to-r from-primary/10 to-secondary/10 border-2 border-primary/20">
            <h3 className="font-bold mb-2 flex items-center">
              <span className="text-2xl mr-2">💡</span>
              Pro Tip
            </h3>
            <p className="text-sm text-gray-700">
              For best results on social media, test your ads with different audiences and
              adjust your targeting based on engagement metrics.
            </p>
          </div>
        </div>
      </div>

      {/* Usage Tips */}
      <div className="mt-12 grid md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-bold mb-2">📊 A/B Testing</h3>
          <p className="text-sm text-gray-600">
            Generate multiple variations and test which performs best with your audience
          </p>
        </div>
        <div className="card">
          <h3 className="font-bold mb-2">🎯 Target Audience</h3>
          <p className="text-sm text-gray-600">
            Match your ad style to your target demographic for better engagement
          </p>
        </div>
        <div className="card">
          <h3 className="font-bold mb-2">📱 Platform Guidelines</h3>
          <p className="text-sm text-gray-600">
            Ensure your ad complies with Facebook and Instagram advertising policies
          </p>
        </div>
      </div>
    </div>
  )
}
