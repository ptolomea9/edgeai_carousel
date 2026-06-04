import { NextRequest, NextResponse } from 'next/server'
import { createClient as createServerClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

/**
 * Upload a Canvas-rendered text-baked image to Supabase Storage
 * and update the slide record with the new image URL.
 *
 * This endpoint receives base64 PNG data from the frontend Canvas renderer
 * and stores it in the carousel-images bucket, then updates the database.
 */
export async function POST(request: NextRequest) {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return NextResponse.json(
      { error: 'Supabase not configured' },
      { status: 500 }
    )
  }

  try {
    const { imageBase64, generationId, slideIndex } = await request.json()

    // Validate required fields
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json(
        { error: 'imageBase64 is required' },
        { status: 400 }
      )
    }

    if (!generationId || typeof generationId !== 'string') {
      return NextResponse.json(
        { error: 'generationId is required' },
        { status: 400 }
      )
    }

    if (typeof slideIndex !== 'number' || slideIndex < 0) {
      return NextResponse.json(
        { error: 'slideIndex must be a non-negative number' },
        { status: 400 }
      )
    }

    // Create Supabase client with service role key (bypasses RLS)
    const supabase = createServerClient(supabaseUrl, supabaseServiceRoleKey)

    // Convert base64 to buffer
    const buffer = Buffer.from(imageBase64, 'base64')
    const path = `${generationId}/slide-${slideIndex + 1}-baked.png`

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('carousel-images')
      .upload(path, buffer, {
        contentType: 'image/png',
        upsert: true, // Overwrite if exists
      })

    if (uploadError) {
      console.error('Supabase upload error:', uploadError)
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500 }
      )
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('carousel-images')
      .getPublicUrl(path)

    const publicUrl = publicUrlData.publicUrl

    // Find the generation record to get its UUID
    const { data: generation, error: genError } = await supabase
      .from('generations')
      .select('id')
      .eq('generation_id', generationId)
      .single()

    if (genError || !generation) {
      console.error('Generation not found:', genError)
      // Still return success with URL - the image was uploaded
      return NextResponse.json({
        success: true,
        url: publicUrl,
        warning: 'Image uploaded but database update failed: generation not found',
      })
    }

    // Update slide record with text-baked URL
    // The image_url field stores the display image (text-baked version)
    // The original_url field stores the clean image (for video)
    const { error: updateError } = await supabase
      .from('slides')
      .update({ image_url: publicUrl })
      .eq('generation_id', generation.id)
      .eq('slide_number', slideIndex + 1) // slide_number is 1-indexed in DB

    if (updateError) {
      console.error('Slide update error:', updateError)
      // Still return success with URL - the image was uploaded
      return NextResponse.json({
        success: true,
        url: publicUrl,
        warning: `Image uploaded but database update failed: ${updateError.message}`,
      })
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
    })
  } catch (error) {
    console.error('Upload text-baked error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 500 }
    )
  }
}
