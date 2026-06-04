/**
 * Canvas Text Renderer
 *
 * Renders text overlays on clean images using the Canvas API.
 * This ensures exact font matching between static images and video
 * (both use Google Fonts - Canvas for static, json2video for video).
 */

import type { CaptionStyles } from '@/components/carousel-creator/types'

// Canvas dimensions matching Instagram Stories / json2video output
const CANVAS_WIDTH = 1080
const CANVAS_HEIGHT = 1920

// Text positioning (matches json2video settings)
const TEXT_POSITIONS = {
  headline: { y: 200, fontSize: 72, maxWidth: 1000 },
  body: { y: 960, fontSize: 56, maxWidth: 920 },
  branding: { y: 1850, fontSize: 44, maxWidth: 400 },
}

// Shadow styles matching json2video shadow levels
const SHADOW_STYLES: Record<number, { blur: number; offset: number; color: string }> = {
  0: { blur: 0, offset: 0, color: 'transparent' },
  1: { blur: 4, offset: 2, color: 'rgba(0,0,0,0.3)' },
  2: { blur: 6, offset: 3, color: 'rgba(0,0,0,0.5)' },
  3: { blur: 10, offset: 0, color: 'rgba(0,0,0,0.8)' }, // Glow effect
}

// Font fallbacks for when Google Font fails to load
const FONT_FALLBACKS: Record<string, string> = {
  'Montserrat': 'Arial, sans-serif',
  'Inter': 'Arial, sans-serif',
  'Poppins': 'Arial, sans-serif',
  'Roboto': 'Arial, sans-serif',
  'Raleway': 'Arial, sans-serif',
  'Quicksand': 'Arial, sans-serif',
  'Playfair Display': 'Georgia, serif',
  'Space Grotesk': 'Arial, sans-serif',
  'Orbitron': 'Arial, sans-serif',
  'Fredoka': 'Arial, sans-serif',
}

export interface TextOverlayConfig {
  cleanImageUrl: string
  headline: string
  bodyText: string
  captionStyles: CaptionStyles
  brandingText?: string
  includeBranding?: boolean
}

export interface TextOverlayResult {
  blob: Blob
  dataUrl: string
}

/**
 * Load an image from URL into an HTMLImageElement
 */
async function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous' // Required for Canvas to read external images
    img.onload = () => resolve(img)
    img.onerror = (e) => reject(new Error(`Failed to load image: ${url}`))
    img.src = url
  })
}

/**
 * Check if a Google Font is available (already loaded via CSS @import)
 * Falls back gracefully if font isn't available
 */
async function ensureFontLoaded(fontFamily: string): Promise<string> {
  try {
    // Check if font is already loaded via CSS
    const fontFace = `bold 48px "${fontFamily}"`
    const loaded = await document.fonts.ready

    // Test if the font is actually available
    if (document.fonts.check(fontFace)) {
      return fontFamily
    }

    // If not available, wait a bit and try again (font may still be loading)
    await new Promise(resolve => setTimeout(resolve, 500))

    if (document.fonts.check(fontFace)) {
      return fontFamily
    }

    // Font not available, use fallback
    console.warn(`Font ${fontFamily} not available, using fallback`)
    return FONT_FALLBACKS[fontFamily] || 'Arial, sans-serif'
  } catch (error) {
    console.warn(`Font check failed for ${fontFamily}:`, error)
    return FONT_FALLBACKS[fontFamily] || 'Arial, sans-serif'
  }
}

/**
 * Wrap text to fit within maxWidth, handling word boundaries
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  // First split by explicit line breaks
  const paragraphs = text.split('\n')
  const lines: string[] = []

  for (const paragraph of paragraphs) {
    const words = paragraph.split(' ')
    let currentLine = ''

    for (const word of words) {
      const testLine = currentLine + (currentLine ? ' ' : '') + word
      const metrics = ctx.measureText(testLine)

      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine)
        currentLine = word
      } else {
        currentLine = testLine
      }
    }

    if (currentLine) {
      lines.push(currentLine)
    }
  }

  return lines
}

/**
 * Draw text with shadow effect
 */
function drawTextWithShadow(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  shadowLevel: number = 2
): void {
  const shadow = SHADOW_STYLES[shadowLevel] || SHADOW_STYLES[2]

  // Apply shadow
  ctx.shadowColor = shadow.color
  ctx.shadowBlur = shadow.blur
  ctx.shadowOffsetX = shadow.offset
  ctx.shadowOffsetY = shadow.offset

  // Draw text
  ctx.fillText(text, x, y)

  // Reset shadow for next draw
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 0
}

/**
 * Draw a semi-transparent background box behind text
 */
function drawTextBackground(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
  padding: number = 20
): void {
  if (lines.length === 0) return

  // Calculate total height and max width
  let maxWidth = 0
  for (const line of lines) {
    const metrics = ctx.measureText(line)
    maxWidth = Math.max(maxWidth, metrics.width)
  }

  const totalHeight = lines.length * lineHeight
  const boxX = x - maxWidth / 2 - padding
  const boxY = y - lineHeight * 0.8 - padding / 2
  const boxWidth = maxWidth + padding * 2
  const boxHeight = totalHeight + padding

  // Draw rounded rectangle background
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.beginPath()
  const radius = 12
  ctx.roundRect(boxX, boxY, boxWidth, boxHeight, radius)
  ctx.fill()
}

/**
 * Main function: Render text overlay on a clean image
 * Returns a Blob and data URL of the resulting image
 */
export async function renderTextOverlay(
  config: TextOverlayConfig
): Promise<TextOverlayResult> {
  const {
    cleanImageUrl,
    headline,
    bodyText,
    captionStyles,
    brandingText = 'RealTPO.com',
    includeBranding = true,
  } = config

  // Create canvas
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_WIDTH
  canvas.height = CANVAS_HEIGHT
  const ctx = canvas.getContext('2d')!

  // Ensure font is loaded
  const fontFamily = await ensureFontLoaded(captionStyles.font)

  // Load and draw background image
  const img = await loadImage(cleanImageUrl)
  ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  // Configure text rendering
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'

  // =========================================================================
  // HEADLINE (top area with background box)
  // =========================================================================
  if (headline.trim()) {
    ctx.font = `bold ${TEXT_POSITIONS.headline.fontSize}px "${fontFamily}", ${FONT_FALLBACKS[captionStyles.font] || 'sans-serif'}`
    ctx.fillStyle = captionStyles.headlineColor

    const headlineLines = wrapText(ctx, headline, TEXT_POSITIONS.headline.maxWidth)
    const headlineLineHeight = TEXT_POSITIONS.headline.fontSize * 1.3
    const headlineX = CANVAS_WIDTH / 2
    const headlineY = TEXT_POSITIONS.headline.y

    // Draw background box
    drawTextBackground(ctx, headlineLines, headlineX, headlineY, headlineLineHeight)

    // Draw each line of headline
    ctx.fillStyle = captionStyles.headlineColor
    headlineLines.forEach((line, index) => {
      const lineY = headlineY + index * headlineLineHeight
      drawTextWithShadow(ctx, line, headlineX, lineY, 2)
    })
  }

  // =========================================================================
  // BODY TEXT (middle area, no background box)
  // =========================================================================
  if (bodyText.trim()) {
    ctx.font = `bold ${TEXT_POSITIONS.body.fontSize}px "${fontFamily}", ${FONT_FALLBACKS[captionStyles.font] || 'sans-serif'}`
    ctx.fillStyle = captionStyles.bodyColor

    const bodyLines = wrapText(ctx, bodyText, TEXT_POSITIONS.body.maxWidth)
    const bodyLineHeight = TEXT_POSITIONS.body.fontSize * 1.4
    const bodyX = CANVAS_WIDTH / 2
    const bodyY = TEXT_POSITIONS.body.y

    // Draw each line of body text
    bodyLines.forEach((line, index) => {
      const lineY = bodyY + index * bodyLineHeight
      drawTextWithShadow(ctx, line, bodyX, lineY, 2)
    })
  }

  // =========================================================================
  // BRANDING (bottom-right watermark)
  // =========================================================================
  if (includeBranding && brandingText.trim()) {
    ctx.font = `bold ${TEXT_POSITIONS.branding.fontSize}px "${fontFamily}", ${FONT_FALLBACKS[captionStyles.font] || 'sans-serif'}`
    ctx.fillStyle = captionStyles.headlineColor
    ctx.globalAlpha = 0.6
    ctx.textAlign = 'right'

    const brandingX = CANVAS_WIDTH - 40
    const brandingY = TEXT_POSITIONS.branding.y

    drawTextWithShadow(ctx, brandingText, brandingX, brandingY, 1)

    // Reset alpha
    ctx.globalAlpha = 1.0
    ctx.textAlign = 'center'
  }

  // Convert canvas to Blob and data URL
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas toBlob returned null'))
          return
        }

        // Also get data URL for immediate preview
        const dataUrl = canvas.toDataURL('image/png')

        resolve({ blob, dataUrl })
      },
      'image/png',
      1.0 // Maximum quality
    )
  })
}

/**
 * Convert a Blob to base64 string (without data URL prefix)
 */
export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string
      // Remove the data URL prefix (e.g., "data:image/png;base64,")
      const base64Data = base64.split(',')[1]
      resolve(base64Data)
    }
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

/**
 * Process multiple slides with text overlays
 * Returns an array of results for each slide
 */
export async function processAllSlides(
  slides: Array<{
    slideNumber: number
    imageUrl: string
    headline: string
    bodyText: string
  }>,
  captionStyles: CaptionStyles,
  brandingText?: string,
  includeBranding?: boolean,
  onProgress?: (current: number, total: number) => void
): Promise<Array<{ slideNumber: number; result: TextOverlayResult }>> {
  const results: Array<{ slideNumber: number; result: TextOverlayResult }> = []

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i]

    onProgress?.(i + 1, slides.length)

    const result = await renderTextOverlay({
      cleanImageUrl: slide.imageUrl,
      headline: slide.headline,
      bodyText: slide.bodyText,
      captionStyles,
      brandingText,
      includeBranding,
    })

    results.push({ slideNumber: slide.slideNumber, result })
  }

  return results
}
