'use client'

import { cn } from '@/lib/utils'
import { FONT_OPTIONS, type FontFamily } from './types'

interface FontSelectorProps {
  value: FontFamily
  onChange: (font: FontFamily) => void
}

export function FontSelector({ value, onChange }: FontSelectorProps) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-gray-300">Font</h4>
      <div className="grid grid-cols-5 gap-2">
        {FONT_OPTIONS.map((font) => (
          <button
            key={font.family}
            type="button"
            onClick={() => onChange(font.family)}
            className={cn(
              'group relative p-3 rounded-lg border transition-all duration-200',
              'hover:bg-[var(--teal-900)]/30 hover:border-[var(--teal-700)]',
              'focus:outline-none focus:ring-2 focus:ring-[var(--teal-500)]/50',
              value === font.family
                ? 'bg-[var(--teal-900)]/50 border-[var(--teal-500)] glow-teal-sm'
                : 'bg-black/30 border-white/10'
            )}
            title={font.description}
          >
            {/* Font name in its own typeface */}
            <span
              className={cn(
                'block text-sm font-bold truncate transition-colors',
                value === font.family ? 'text-[var(--teal-300)]' : 'text-white'
              )}
              style={{ fontFamily: `"${font.family}", ${font.category}` }}
            >
              {font.family.split(' ')[0]}
            </span>

            {/* Category indicator */}
            <span className="block text-[10px] text-gray-500 mt-1 capitalize">
              {font.category === 'sans-serif' ? 'Sans' : font.category === 'serif' ? 'Serif' : 'Display'}
            </span>

            {/* Selected indicator */}
            {value === font.family && (
              <div className="absolute top-1 right-1 size-2 rounded-full bg-[var(--teal-400)]" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
