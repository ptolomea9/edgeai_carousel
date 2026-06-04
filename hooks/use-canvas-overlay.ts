'use client'

import { useState, useCallback } from 'react'
import {
  renderTextOverlay,
  blobToBase64,
} from '@/lib/canvas-text-renderer'
import type { CaptionStyles } from '@/components/carousel-creator/types'

interface SlideData {
  slideNumber: number
  imageUrl: string
  headline: string
  bodyText: string
}

interface OverlayProgress {
  status: 'idle' | 'overlaying' | 'uploading' | 'complete' | 'error'
  currentSlide: number
  totalSlides: number
  message: string
}

interface OverlayResult {
  slideNumber: number
  url: string
  success: boolean
  error?: string
}

/**
 * Hook to handle Canvas text overlay rendering and uploading
 *
 * This hook:
 * 1. Takes clean images from n8n generation
 * 2. Renders text overlays using Canvas API with user's caption styles
 * 3. Uploads text-baked images to Supabase
 * 4. Returns progress updates and final URLs
 */
export function useCanvasOverlay() {
  const [progress, setProgress] = useState<OverlayProgress>({
    status: 'idle',
    currentSlide: 0,
    totalSlides: 0,
    message: '',
  })

  const applyTextOverlays = useCallback(
    async (
      generationId: string,
      slides: SlideData[],
      captionStyles: CaptionStyles,
      brandingText?: string,
      includeBranding?: boolean
    ): Promise<OverlayResult[]> => {
      const results: OverlayResult[] = []

      setProgress({
        status: 'overlaying',
        currentSlide: 0,
        totalSlides: slides.length,
        message: 'Preparing text overlays...',
      })

      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i]

        // Update progress
        setProgress({
          status: 'overlaying',
          currentSlide: i + 1,
          totalSlides: slides.length,
          message: `Adding text to slide ${i + 1}...`,
        })

        try {
          // Render text overlay using Canvas
          const { blob } = await renderTextOverlay({
            cleanImageUrl: slide.imageUrl,
            headline: slide.headline,
            bodyText: slide.bodyText,
            captionStyles,
            brandingText,
            includeBranding,
          })

          // Convert to base64 for upload
          const base64 = await blobToBase64(blob)

          // Update progress to uploading
          setProgress({
            status: 'uploading',
            currentSlide: i + 1,
            totalSlides: slides.length,
            message: `Uploading slide ${i + 1}...`,
          })

          // Upload to Supabase
          const uploadResponse = await fetch('/api/upload-text-baked', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              imageBase64: base64,
              generationId,
              slideIndex: i,
            }),
          })

          if (!uploadResponse.ok) {
            const error = await uploadResponse.text()
            throw new Error(`Upload failed: ${error}`)
          }

          const { url } = await uploadResponse.json()

          results.push({
            slideNumber: slide.slideNumber,
            url,
            success: true,
          })
        } catch (error) {
          console.error(`Failed to overlay slide ${i + 1}:`, error)
          results.push({
            slideNumber: slide.slideNumber,
            url: slide.imageUrl, // Fall back to original clean image
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          })
        }
      }

      // Complete
      setProgress({
        status: 'complete',
        currentSlide: slides.length,
        totalSlides: slides.length,
        message: 'Text overlays complete',
      })

      return results
    },
    []
  )

  const resetProgress = useCallback(() => {
    setProgress({
      status: 'idle',
      currentSlide: 0,
      totalSlides: 0,
      message: '',
    })
  }, [])

  return {
    progress,
    applyTextOverlays,
    resetProgress,
  }
}
