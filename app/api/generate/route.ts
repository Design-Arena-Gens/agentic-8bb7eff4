import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

interface StyleConfig {
  backgroundColor: string
  accentColor: string
  textColor: string
  overlay: string
}

const styleConfigs: Record<string, StyleConfig> = {
  modern: {
    backgroundColor: '#6366f1',
    accentColor: '#ec4899',
    textColor: '#ffffff',
    overlay: 'linear-gradient',
  },
  minimal: {
    backgroundColor: '#ffffff',
    accentColor: '#000000',
    textColor: '#000000',
    overlay: 'none',
  },
  ecommerce: {
    backgroundColor: '#ff6b6b',
    accentColor: '#ffd93d',
    textColor: '#ffffff',
    overlay: 'radial',
  },
  luxury: {
    backgroundColor: '#1a1a1a',
    accentColor: '#d4af37',
    textColor: '#ffffff',
    overlay: 'dark',
  },
}

function generateSVG(
  productImageBase64: string,
  prompt: string,
  adSize: string,
  adStyle: string
): string {
  const [width, height] = adSize.split('x').map(Number)
  const style = styleConfigs[adStyle] || styleConfigs.modern

  let backgroundDef = ''
  let backgroundFill = style.backgroundColor

  if (adStyle === 'modern') {
    backgroundDef = `<defs>
      <linearGradient id="bg-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${style.backgroundColor};stop-opacity:1" />
        <stop offset="100%" style="stop-color:${style.accentColor};stop-opacity:1" />
      </linearGradient>
    </defs>`
    backgroundFill = 'url(#bg-gradient)'
  } else if (adStyle === 'ecommerce') {
    backgroundDef = `<defs>
      <radialGradient id="bg-gradient" cx="50%" cy="50%" r="50%">
        <stop offset="0%" style="stop-color:${style.backgroundColor};stop-opacity:1" />
        <stop offset="100%" style="stop-color:${style.accentColor};stop-opacity:1" />
      </radialGradient>
    </defs>`
    backgroundFill = 'url(#bg-gradient)'
  }

  const productY = height * 0.15
  const productHeight = height * 0.6
  const productX = width * 0.15
  const productWidth = width * 0.7

  const textY = height * 0.85
  const textHeight = height * 0.12

  const displayText = prompt.split(' ').slice(0, 6).join(' ')
  const fontSize = height * 0.04

  let decorations = ''
  if (adStyle !== 'minimal') {
    const decorSize = width * 0.03
    decorations = `
      <rect x="${width * 0.05}" y="${height * 0.05}" width="${decorSize}" height="${decorSize}" fill="${style.accentColor}" />
      <rect x="${width * 0.92}" y="${height * 0.05}" width="${decorSize}" height="${decorSize}" fill="${style.accentColor}" />
    `
  }

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    ${backgroundDef}
    <rect width="${width}" height="${height}" fill="${backgroundFill}"/>

    <filter id="shadow">
      <feDropShadow dx="0" dy="15" stdDeviation="20" flood-opacity="0.3"/>
    </filter>

    <image
      href="data:image/png;base64,${productImageBase64}"
      x="${productX}"
      y="${productY}"
      width="${productWidth}"
      height="${productHeight}"
      preserveAspectRatio="xMidYMid meet"
      filter="url(#shadow)"
    />

    <rect x="0" y="${textY - textHeight / 2}" width="${width}" height="${textHeight}" fill="rgba(0, 0, 0, 0.6)"/>

    <text
      x="${width / 2}"
      y="${textY}"
      font-family="Arial, sans-serif"
      font-size="${fontSize}"
      font-weight="bold"
      fill="${style.textColor}"
      text-anchor="middle"
      dominant-baseline="middle"
    >${displayText}</text>

    ${decorations}
  </svg>`
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const prompt = formData.get('prompt') as string
    const productImage = formData.get('productImage') as File
    const adSize = formData.get('adSize') as string
    const adStyle = formData.get('adStyle') as string

    if (!prompt || !productImage || !adSize || !adStyle) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Convert uploaded file to base64
    const bytes = await productImage.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString('base64')

    // Generate SVG
    const svg = generateSVG(base64, prompt, adSize, adStyle)

    // Return SVG as data URL
    const svgBase64 = Buffer.from(svg).toString('base64')
    const imageUrl = `data:image/svg+xml;base64,${svgBase64}`

    return NextResponse.json({ imageUrl })
  } catch (error) {
    console.error('Error in generate API:', error)
    return NextResponse.json(
      { error: 'Failed to generate ad image' },
      { status: 500 }
    )
  }
}
