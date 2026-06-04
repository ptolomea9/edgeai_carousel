'use client'

import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { ANIMATION_STYLES, type AnimationStyleId } from './types'
import { RotateCcw } from 'lucide-react'

interface AnimationPreviewCardProps {
  label: string
  value: AnimationStyleId
  onChange: (animationId: AnimationStyleId) => void
  previewText?: string
  previewColor?: string
  previewFont?: string
}

export function AnimationPreviewCard({
  label,
  value,
  onChange,
  previewText = 'Sample Text',
  previewColor = '#FFFFFF',
  previewFont = 'Montserrat',
}: AnimationPreviewCardProps) {
  const [hoveredId, setHoveredId] = useState<AnimationStyleId | null>(null)
  const [animationKey, setAnimationKey] = useState(0)

  // Replay animation
  const handleReplay = () => {
    setAnimationKey((k) => k + 1)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-300">{label}</h4>
        <button
          type="button"
          onClick={handleReplay}
          className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-[var(--teal-300)] transition-colors"
          title="Replay animation"
        >
          <RotateCcw className="size-3" />
          Replay
        </button>
      </div>

      {/* Animation options grid */}
      <div className="grid grid-cols-3 gap-2">
        {ANIMATION_STYLES.map((animation) => (
          <button
            key={animation.id}
            type="button"
            onClick={() => onChange(animation.id)}
            onMouseEnter={() => setHoveredId(animation.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={cn(
              'relative p-3 rounded-lg border transition-all duration-200',
              'hover:bg-[var(--teal-900)]/30 hover:border-[var(--teal-700)]',
              'focus:outline-none focus:ring-2 focus:ring-[var(--teal-500)]/50',
              value === animation.id
                ? 'bg-[var(--teal-900)]/50 border-[var(--teal-500)] glow-teal-sm'
                : 'bg-black/30 border-white/10'
            )}
          >
            {/* Animation preview area */}
            <div className="h-8 flex items-center justify-center overflow-hidden mb-2">
              <span
                key={`${animation.id}-${animationKey}`}
                className={cn(
                  'text-sm font-bold truncate',
                  // Apply animation on hover or when selected
                  (hoveredId === animation.id || value === animation.id) && animation.cssAnimation
                )}
                style={{
                  color: previewColor,
                  fontFamily: `"${previewFont}", sans-serif`,
                  animationPlayState: hoveredId === animation.id || value === animation.id ? 'running' : 'paused',
                }}
              >
                Aa
              </span>
            </div>

            {/* Animation name */}
            <span
              className={cn(
                'block text-xs font-medium truncate transition-colors',
                value === animation.id ? 'text-[var(--teal-300)]' : 'text-white'
              )}
            >
              {animation.name}
            </span>

            {/* Selected indicator */}
            {value === animation.id && (
              <div className="absolute top-1 right-1 size-2 rounded-full bg-[var(--teal-400)]" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
