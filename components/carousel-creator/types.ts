// ============================================================================
// Caption Styling Types (defined first for forward reference)
// ============================================================================

/**
 * Animation style IDs matching json2video caption animation styles
 */
export type AnimationStyleId = '002' | '003' | '004' | '005' | '006' | '007'

/**
 * Animation style metadata for UI display
 */
export interface AnimationStyle {
  id: AnimationStyleId
  name: string
  description: string
  cssAnimation: string // CSS animation name for preview
}

export const ANIMATION_STYLES: AnimationStyle[] = [
  { id: '002', name: 'Fade In', description: 'Smooth fade entrance', cssAnimation: 'caption-fade-in' },
  { id: '003', name: 'Word-by-Word', description: 'Words appear sequentially', cssAnimation: 'caption-word-by-word' },
  { id: '004', name: 'Letter-by-Letter', description: 'Each letter appears', cssAnimation: 'caption-letter-by-letter' },
  { id: '005', name: 'Jumping', description: 'Energetic bounce', cssAnimation: 'caption-jumping' },
  { id: '006', name: 'Revealing', description: 'Progressive reveal', cssAnimation: 'caption-revealing' },
  { id: '007', name: 'Domino', description: 'Letters fall in sequence', cssAnimation: 'caption-domino' },
]

/**
 * Curated Google Fonts supported by json2video
 */
export type FontFamily =
  | 'Montserrat'
  | 'Inter'
  | 'Poppins'
  | 'Roboto'
  | 'Raleway'
  | 'Quicksand'
  | 'Playfair Display'
  | 'Space Grotesk'
  | 'Orbitron'
  | 'Fredoka'

export interface FontOption {
  family: FontFamily
  category: 'sans-serif' | 'serif' | 'display'
  description: string
}

export const FONT_OPTIONS: FontOption[] = [
  { family: 'Montserrat', category: 'sans-serif', description: 'Corporate, minimalist' },
  { family: 'Inter', category: 'sans-serif', description: 'Modern UI, highly readable' },
  { family: 'Poppins', category: 'sans-serif', description: 'Rounded, friendly' },
  { family: 'Roboto', category: 'sans-serif', description: 'Clean, versatile' },
  { family: 'Raleway', category: 'sans-serif', description: 'Elegant, thin-weight' },
  { family: 'Quicksand', category: 'sans-serif', description: 'Soft, modern' },
  { family: 'Playfair Display', category: 'serif', description: 'Luxury, sophisticated' },
  { family: 'Space Grotesk', category: 'sans-serif', description: 'Tech-forward, geometric' },
  { family: 'Orbitron', category: 'display', description: 'Futuristic, sci-fi' },
  { family: 'Fredoka', category: 'sans-serif', description: 'Rounded, approachable' },
]

/**
 * Preset colors for quick selection
 */
export const PRESET_COLORS = [
  '#FFFFFF', // White
  '#000000', // Black
  '#FF00FF', // Magenta (synthwave)
  '#FFFF00', // Yellow (comic)
  '#00FFFF', // Cyan
  '#FF6B6B', // Coral (anime)
  '#FFD93D', // Golden (pixar)
  '#5C4033', // Brown (watercolor)
] as const

/**
 * Complete caption styling configuration
 */
export interface CaptionStyles {
  font: FontFamily
  headlineColor: string      // HEX color
  bodyColor: string          // HEX color
  headlineAnimation: AnimationStyleId
  bodyAnimation: AnimationStyleId
}

/**
 * Default caption styles
 */
export const DEFAULT_CAPTION_STYLES: CaptionStyles = {
  font: 'Montserrat',
  headlineColor: '#FFFFFF',
  bodyColor: '#FFFFFF',
  headlineAnimation: '005', // Jumping
  bodyAnimation: '003',     // Word-by-Word
}

// ============================================================================
// Slide & Carousel Types
// ============================================================================

export interface SlideContent {
  id: string
  slideNumber: number
  headline: string
  bodyText: string
  characterAction?: string  // e.g., "owl perched on bridge, wings folded, head tilted curiously"
}

export interface CarouselConfig {
  heroImage: string | null // base64 encoded image
  slideCount: number
  artStyle: ArtStyle
  customStylePrompt?: string
  slides: SlideContent[]
  branding?: {
    text: string
    position?: 'watermark'  // Always bottom-right watermark, kept for API compatibility
  }
  outputType: OutputType
  musicTrackId?: string
  musicUrl?: string // Direct URL for custom-generated tracks (bypasses getMusicUrl lookup)
  recipientEmail?: string // Email to send results to
  captionStyles?: CaptionStyles // User-controlled caption styling (fonts, colors, animations)
}

export type ArtStyle =
  | 'synthwave'
  | 'anime'
  | '3d-pixar'
  | 'watercolor'
  | 'minimalist'
  | 'comic'
  | 'photorealistic'
  | 'custom'

export const ART_STYLE_LABELS: Record<ArtStyle, string> = {
  synthwave: 'Synthwave / Miami Vice',
  anime: 'Anime / Manga',
  '3d-pixar': '3D Pixar Style',
  watercolor: 'Watercolor',
  minimalist: 'Minimalist / Corporate',
  comic: 'Comic Book',
  photorealistic: 'Photorealistic',
  custom: 'Custom Style',
}

export const ART_STYLE_DESCRIPTIONS: Record<ArtStyle, string> = {
  synthwave: 'Neon colors, sunset gradients, retro 80s aesthetic',
  anime: 'Japanese animation style with bold lines and expressive characters',
  '3d-pixar': 'High-quality 3D rendering with warm, friendly characters',
  watercolor: 'Soft, artistic watercolor painting style',
  minimalist: 'Clean, professional look with simple shapes and muted colors',
  comic: 'Bold outlines, halftone dots, dynamic action poses',
  photorealistic: 'Highly detailed, realistic imagery',
  custom: 'Describe your own custom art style',
}

export type OutputType = 'static' | 'video' | 'both'

// ============================================================================
// Music Types
// ============================================================================

export interface MusicTrack {
  id: string
  title: string
  artist: string
  duration: number
  category: 'upbeat' | 'corporate' | 'chill' | 'epic' | 'emotional'
  previewUrl: string
  fullUrl: string
  bpm?: number
}

// ============================================================================
// Generation Status Types
// ============================================================================

export interface GenerationStatus {
  status: 'pending' | 'analyzing' | 'generating' | 'overlaying' | 'animating' | 'complete' | 'error'
  progress: number
  currentSlide?: number
  totalSlides?: number
  message?: string
  error?: string
  results?: GenerationResult
}

export interface GenerationResult {
  slides: GeneratedSlide[]
  videoUrl?: string
  zipUrl?: string
}

export interface GeneratedSlide {
  id: string
  imageUrl: string
  processedImageUrl?: string  // Text-baked image for static display
  slideNumber: number
}
