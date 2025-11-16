'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

type AdSize = '1080x1080' | '1080x1350'
type AdStyle = 'modern' | 'minimal' | 'ecommerce' | 'luxury'

export default function Home() {
  const router = useRouter()
  const [prompt, setPrompt] = useState('')
  const [productImage, setProductImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [adSize, setAdSize] = useState<AdSize>('1080x1080')
  const [adStyle, setAdStyle] = useState<AdStyle>('modern')
  const [isGenerating, setIsGenerating] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0])
    }
  }

  const handleFileChange = (file: File) => {
    if (file && (file.type === 'image/png' || file.type === 'image/jpeg')) {
      setProductImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleGenerate = async () => {
    if (!prompt || !productImage) {
      alert('Please provide both a prompt and a product image')
      return
    }

    setIsGenerating(true)

    try {
      const formData = new FormData()
      formData.append('prompt', prompt)
      formData.append('productImage', productImage)
      formData.append('adSize', adSize)
      formData.append('adStyle', adStyle)

      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Generation failed')
      }

      const data = await response.json()

      // Store generation data in sessionStorage
      sessionStorage.setItem('generatedAd', JSON.stringify({
        imageUrl: data.imageUrl,
        prompt,
        adSize,
        adStyle,
        timestamp: Date.now()
      }))

      router.push('/preview')
    } catch (error) {
      console.error('Error generating ad:', error)
      alert('Failed to generate ad. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4 gradient-text">
          Create Stunning Ad Images
        </h1>
        <p className="text-gray-600 text-lg">
          Generate professional promotional images for Facebook & Instagram using AI
        </p>
      </div>

      <div className="card max-w-3xl mx-auto">
        <div className="space-y-6">
          {/* Prompt Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Ad Description
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your ad concept... (e.g., 'Summer sale banner with tropical vibes, bright colors, and festive atmosphere')"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none resize-none"
              rows={4}
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Product Image
            </label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? 'border-primary bg-primary/5' : 'border-gray-300'
              }`}
            >
              {imagePreview ? (
                <div className="space-y-4">
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    className="max-h-64 mx-auto rounded-lg"
                  />
                  <button
                    onClick={() => {
                      setProductImage(null)
                      setImagePreview(null)
                    }}
                    className="text-red-500 hover:text-red-700 font-medium"
                  >
                    Remove Image
                  </button>
                </div>
              ) : (
                <div>
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <p className="mt-2 text-sm text-gray-600">
                    <label className="cursor-pointer text-primary font-semibold hover:text-secondary">
                      Upload a file
                      <input
                        type="file"
                        className="hidden"
                        accept="image/png,image/jpeg"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleFileChange(e.target.files[0])
                          }
                        }}
                      />
                    </label>
                    {' '}or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PNG or JPG up to 10MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Ad Size Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Ad Size
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setAdSize('1080x1080')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  adSize === '1080x1080'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-semibold">Square</div>
                <div className="text-sm text-gray-600">1080 × 1080</div>
                <div className="text-xs text-gray-500 mt-1">Instagram Post</div>
              </button>
              <button
                onClick={() => setAdSize('1080x1350')}
                className={`p-4 border-2 rounded-lg transition-all ${
                  adSize === '1080x1350'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-semibold">Portrait</div>
                <div className="text-sm text-gray-600">1080 × 1350</div>
                <div className="text-xs text-gray-500 mt-1">Instagram Story</div>
              </button>
            </div>
          </div>

          {/* Style Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Ad Style
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(['modern', 'minimal', 'ecommerce', 'luxury'] as AdStyle[]).map((style) => (
                <button
                  key={style}
                  onClick={() => setAdStyle(style)}
                  className={`py-3 px-4 border-2 rounded-lg font-medium capitalize transition-all ${
                    adStyle === style
                      ? 'border-primary bg-primary text-white'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={!prompt || !productImage || isGenerating}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isGenerating ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Generating Your Ad...
              </>
            ) : (
              'Generate Ad'
            )}
          </button>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid md:grid-cols-3 gap-6 mt-16">
        <div className="card text-center">
          <div className="text-4xl mb-3">🎨</div>
          <h3 className="font-bold text-lg mb-2">AI-Powered Design</h3>
          <p className="text-gray-600 text-sm">
            Advanced AI creates professional ad designs tailored to your brand
          </p>
        </div>
        <div className="card text-center">
          <div className="text-4xl mb-3">⚡</div>
          <h3 className="font-bold text-lg mb-2">Instant Generation</h3>
          <p className="text-gray-600 text-sm">
            Get high-quality ad images in seconds, not hours
          </p>
        </div>
        <div className="card text-center">
          <div className="text-4xl mb-3">📱</div>
          <h3 className="font-bold text-lg mb-2">Social Media Ready</h3>
          <p className="text-gray-600 text-sm">
            Optimized sizes for Facebook and Instagram platforms
          </p>
        </div>
      </div>
    </div>
  )
}
