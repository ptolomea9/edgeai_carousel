'use client'

import { useState, useCallback, useEffect } from 'react'
import { HexColorPicker, HexColorInput } from 'react-colorful'
import { cn } from '@/lib/utils'
import { PRESET_COLORS } from './types'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface ColorPickerProps {
  label: string
  value: string
  onChange: (color: string) => void
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [localValue, setLocalValue] = useState(value)

  // Sync local value with prop
  useEffect(() => {
    setLocalValue(value)
  }, [value])

  // Debounced change handler for picker
  const handlePickerChange = useCallback((newColor: string) => {
    setLocalValue(newColor)
    onChange(newColor)
  }, [onChange])

  // Parse hex to RGB
  const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null
  }

  // RGB to hex
  const rgbToHex = (r: number, g: number, b: number): string => {
    return (
      '#' +
      [r, g, b]
        .map((x) => {
          const hex = Math.max(0, Math.min(255, x)).toString(16)
          return hex.length === 1 ? '0' + hex : hex
        })
        .join('')
    ).toUpperCase()
  }

  const rgb = hexToRgb(localValue)

  const handleRgbChange = (channel: 'r' | 'g' | 'b', val: string) => {
    const num = parseInt(val, 10)
    if (isNaN(num) || !rgb) return
    const newRgb = { ...rgb, [channel]: num }
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b)
    setLocalValue(newHex)
    onChange(newHex)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">{label}</span>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-2 py-1 rounded-md bg-black/30 border border-white/10 hover:border-[var(--teal-700)] transition-colors"
        >
          {/* Color swatch preview */}
          <div
            className="size-5 rounded border border-white/20"
            style={{ backgroundColor: localValue }}
          />
          <span className="text-xs font-mono text-gray-300">{localValue}</span>
          {isExpanded ? (
            <ChevronUp className="size-3 text-gray-500" />
          ) : (
            <ChevronDown className="size-3 text-gray-500" />
          )}
        </button>
      </div>

      {/* Preset swatches - always visible */}
      <div className="flex gap-1.5 flex-wrap">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => {
              setLocalValue(color)
              onChange(color)
            }}
            className={cn(
              'size-7 rounded-md border-2 transition-all duration-150',
              'hover:scale-110 hover:shadow-lg',
              localValue.toUpperCase() === color
                ? 'border-[var(--teal-400)] ring-2 ring-[var(--teal-400)]/30'
                : 'border-white/20 hover:border-white/40'
            )}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>

      {/* Expanded color picker */}
      {isExpanded && (
        <div className="pt-3 space-y-3 animate-fade-in-up">
          {/* Gradient picker */}
          <div className="relative">
            <HexColorPicker
              color={localValue}
              onChange={handlePickerChange}
              className="!w-full"
            />
          </div>

          {/* RGB inputs */}
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-[10px] text-gray-500 mb-1">R</label>
              <input
                type="number"
                min={0}
                max={255}
                value={rgb?.r ?? 255}
                onChange={(e) => handleRgbChange('r', e.target.value)}
                className="w-full px-2 py-1.5 bg-black/50 border border-white/10 rounded text-sm text-center text-white focus:outline-none focus:border-[var(--teal-500)]"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] text-gray-500 mb-1">G</label>
              <input
                type="number"
                min={0}
                max={255}
                value={rgb?.g ?? 255}
                onChange={(e) => handleRgbChange('g', e.target.value)}
                className="w-full px-2 py-1.5 bg-black/50 border border-white/10 rounded text-sm text-center text-white focus:outline-none focus:border-[var(--teal-500)]"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] text-gray-500 mb-1">B</label>
              <input
                type="number"
                min={0}
                max={255}
                value={rgb?.b ?? 255}
                onChange={(e) => handleRgbChange('b', e.target.value)}
                className="w-full px-2 py-1.5 bg-black/50 border border-white/10 rounded text-sm text-center text-white focus:outline-none focus:border-[var(--teal-500)]"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] text-gray-500 mb-1">HEX</label>
              <HexColorInput
                color={localValue}
                onChange={(c) => {
                  const upper = c.toUpperCase()
                  setLocalValue(upper)
                  onChange(upper)
                }}
                prefixed
                className="w-full px-2 py-1.5 bg-black/50 border border-white/10 rounded text-sm text-center text-white font-mono focus:outline-none focus:border-[var(--teal-500)]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
