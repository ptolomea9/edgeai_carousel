'use client'

import { useState, useEffect } from 'react'
import { RotateCcw, Type, Palette, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FontSelector } from './font-selector'
import { ColorPicker } from './color-picker'
import { AnimationPreviewCard } from './animation-preview-card'
import {
  type FontFamily,
  type AnimationStyleId,
  type CaptionStyles,
  DEFAULT_CAPTION_STYLES,
} from './types'

interface CaptionStylePickerProps {
  captionStyles: CaptionStyles
  onChange: (styles: CaptionStyles) => void
  sampleHeadline?: string
  sampleBody?: string
}

export function CaptionStylePicker({
  captionStyles,
  onChange,
  sampleHeadline = 'Dream Home',
  sampleBody = 'Find your perfect space today',
}: CaptionStylePickerProps) {
  const [animationKey, setAnimationKey] = useState(0)

  // Individual change handlers
  const handleFontChange = (font: FontFamily) => {
    onChange({ ...captionStyles, font })
  }

  const handleHeadlineColorChange = (color: string) => {
    onChange({ ...captionStyles, headlineColor: color })
  }

  const handleBodyColorChange = (color: string) => {
    onChange({ ...captionStyles, bodyColor: color })
  }

  const handleHeadlineAnimationChange = (animationId: AnimationStyleId) => {
    onChange({ ...captionStyles, headlineAnimation: animationId })
  }

  const handleBodyAnimationChange = (animationId: AnimationStyleId) => {
    onChange({ ...captionStyles, bodyAnimation: animationId })
  }

  // Reset to defaults
  const handleReset = () => {
    onChange(DEFAULT_CAPTION_STYLES)
  }

  // Replay preview animation
  const handleReplayPreview = () => {
    setAnimationKey((k) => k + 1)
  }

  return (
    <div className="space-y-6">
      {/* Header with reset button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Type className="size-5 text-[var(--teal-400)]" />
          <h3 className="font-medium">Caption Styling</h3>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-400 hover:text-[var(--teal-300)] bg-black/30 border border-white/10 rounded-md hover:border-[var(--teal-700)] transition-all"
        >
          <RotateCcw className="size-3" />
          Reset to Defaults
        </button>
      </div>

      {/* Font Selection */}
      <section className="p-4 bg-black/30 border border-white/5 rounded-lg">
        <FontSelector value={captionStyles.font} onChange={handleFontChange} />
      </section>

      {/* Color Selection */}
      <section className="p-4 bg-black/30 border border-white/5 rounded-lg space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <Palette className="size-4 text-gray-400" />
          <h4 className="text-sm font-medium text-gray-300">Colors</h4>
        </div>
        <ColorPicker
          label="Headline Color"
          value={captionStyles.headlineColor}
          onChange={handleHeadlineColorChange}
        />
        <ColorPicker
          label="Body Color"
          value={captionStyles.bodyColor}
          onChange={handleBodyColorChange}
        />
      </section>

      {/* Animation Selection */}
      <section className="p-4 bg-black/30 border border-white/5 rounded-lg space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="size-4 text-gray-400" />
          <h4 className="text-sm font-medium text-gray-300">Animations</h4>
        </div>
        <AnimationPreviewCard
          label="Headline Animation"
          value={captionStyles.headlineAnimation}
          onChange={handleHeadlineAnimationChange}
          previewColor={captionStyles.headlineColor}
          previewFont={captionStyles.font}
        />
        <AnimationPreviewCard
          label="Body Animation"
          value={captionStyles.bodyAnimation}
          onChange={handleBodyAnimationChange}
          previewColor={captionStyles.bodyColor}
          previewFont={captionStyles.font}
        />
      </section>

      {/* Live Preview */}
      <section className="p-4 bg-black/30 border border-white/5 rounded-lg">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-gray-300">Live Preview</h4>
          <button
            type="button"
            onClick={handleReplayPreview}
            className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-[var(--teal-300)] transition-colors"
          >
            <RotateCcw className="size-3" />
            Replay
          </button>
        </div>

        {/* Preview card mimicking video appearance */}
        <div className="relative aspect-[9/16] max-h-[300px] w-full bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 rounded-lg overflow-hidden border border-white/10">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,221,199,0.1),transparent_70%)]" />
          </div>

          {/* Headline preview (top area) */}
          <div className="absolute top-[10%] inset-x-0 flex justify-center px-4">
            <div className="bg-black/40 backdrop-blur-sm rounded-lg px-4 py-2">
              <span
                key={`headline-${animationKey}`}
                className={cn(
                  'block text-lg font-bold text-center',
                  `caption-${captionStyles.headlineAnimation === '002' ? 'fade-in' :
                    captionStyles.headlineAnimation === '003' ? 'word-by-word' :
                    captionStyles.headlineAnimation === '004' ? 'letter-by-letter' :
                    captionStyles.headlineAnimation === '005' ? 'jumping' :
                    captionStyles.headlineAnimation === '006' ? 'revealing' : 'domino'}`
                )}
                style={{
                  color: captionStyles.headlineColor,
                  fontFamily: `"${captionStyles.font}", sans-serif`,
                  textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                }}
              >
                {sampleHeadline}
              </span>
            </div>
          </div>

          {/* Body preview (middle area) */}
          <div className="absolute top-[45%] inset-x-0 flex justify-center px-4">
            <span
              key={`body-${animationKey}`}
              className={cn(
                'block text-sm font-bold text-center',
                `caption-${captionStyles.bodyAnimation === '002' ? 'fade-in' :
                  captionStyles.bodyAnimation === '003' ? 'word-by-word' :
                  captionStyles.bodyAnimation === '004' ? 'letter-by-letter' :
                  captionStyles.bodyAnimation === '005' ? 'jumping' :
                  captionStyles.bodyAnimation === '006' ? 'revealing' : 'domino'}`
              )}
              style={{
                color: captionStyles.bodyColor,
                fontFamily: `"${captionStyles.font}", sans-serif`,
                textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                animationDelay: '0.5s',
              }}
            >
              {sampleBody}
            </span>
          </div>

          {/* Branding preview (bottom area) */}
          <div className="absolute bottom-[5%] right-4">
            <span
              className="text-xs font-medium opacity-50"
              style={{
                color: captionStyles.headlineColor,
                fontFamily: `"${captionStyles.font}", sans-serif`,
              }}
            >
              RealTPO.com
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}
