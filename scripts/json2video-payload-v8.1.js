// Build json2video API payload for merging video clips with text overlays
// v7.0: Added kinetic typography animations for headlines
// v7.1: Added soundtrack with infinite loop to support any video length (3-10+ slides)
// v8.1: Enhanced 3D shadow effects for text depth
//       - Headline: kinetic animation with fade-out=0.3s
//       - Body/Branding: Full duration with fade-out=0.3s (no start/fade-in on HTML elements)
//       - Enhanced shadows for more depth (synthwave, anime, comic, etc.)
// v8.1.1: Fix body text not appearing - removed start/fade-in from HTML elements
//         (json2video doesn't support start+fade-in with position: 'custom')
// v8.2: Body text now uses native text element with kinetic animation (same as headline)
//       - Staggered start (0.8s) so body appears AFTER headline finishes animating
//       - Creates dynamic reveal effect: headline animates first, then body follows
// v8.3: Fix aspect ratio cropping for Instagram feed
//       - Changed from instagram-story (9:16) to custom 4:5 (1080x1350)
//       - Adjusted text Y positions for shorter canvas
//       - Body text uses fade-in ('002') instead of kinetic animation
const data = $input.first().json;

if (!data.videoClips || data.videoClips.length === 0) {
  return [{
    json: {
      error: 'No video clips to merge',
      payload: null,
      generationId: data.generationId,
      recipientEmail: data.recipientEmail,
      videoClips: [],
      totalClips: 0,
      successCount: 0,
      allSuccess: false
    }
  }];
}

// Text sanitization function to fix common formatting issues
function sanitizeText(text) {
  if (!text) return '';
  return text
    .replace(/:\s*-\s*/g, ': ')
    .replace(/^\s*-\s*/g, '')
    .replace(/!{2,}/g, '!')
    .replace(/[!?.:,]+$/g, match => match[0])
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// Format body text as HTML for proper bullet/paragraph rendering
function formatBodyTextAsHtml(text, style) {
  if (!text) return null;

  const lines = text.split('\n');
  const hasBullets = lines.some(line => line.trim().startsWith('-'));

  if (hasBullets) {
    let html = '';
    let inList = false;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('-')) {
        if (!inList) {
          html += '<ul style="list-style-type: disc; padding-left: 20px; margin: 10px 0; text-align: left;">';
          inList = true;
        }
        html += `<li style="margin: 8px 0;">${trimmed.substring(1).trim()}</li>`;
      } else if (trimmed) {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        html += `<p style="margin: 8px 0;">${trimmed}</p>`;
      }
    }
    if (inList) html += '</ul>';

    return html;
  } else {
    return text.split('\n').filter(l => l.trim()).map(l =>
      `<p style="margin: 8px 0;">${l.trim()}</p>`
    ).join('');
  }
}

// ============================================================
// TEXT ANIMATION MAPPING - Art style specific kinetic typography
// ============================================================
// Animation style IDs from json2video:
// 001 = Static, 002 = Fade In, 003 = Word-by-Word, 004 = Letter-by-Letter
// 005 = Jumping, 006 = Revealing, 007 = Domino, 008 = Split
// 009 = Free Entry, 010 = Free Exit, 011 = Block Display
// ============================================================
const textAnimationByStyle = {
  'synthwave': '005',      // jumping - energetic neon vibes
  'anime': '003',          // word-by-word - dramatic reveal
  '3d-pixar': '002',       // fade in - smooth, friendly
  'watercolor': '006',     // revealing - artistic, flowing
  'minimalist': '002',     // fade in - clean, professional
  'comic': '005',          // jumping - dynamic action
  'photorealistic': '002', // fade in - subtle, elegant
  'custom': '003'          // word-by-word - default
};

// Art style to text styling mapping
// Enhanced shadows for 3D depth effect
const artStyleTextMap = {
  'synthwave': {
    headlineFont: 'Orbitron',
    headlineColor: '#ff00ff',
    headlineSize: 72,
    headlineShadow: '0 0 10px #ff00ff, 0 0 20px #ff00ff, 0 0 40px #ff00ff, 0 0 80px #ff00ff',
    bodyFont: 'Orbitron',
    bodyColor: '#ff00ff',
    bodySize: 64,
    bodyShadow: '0 0 8px #ff00ff, 0 0 16px #ff00ff, 0 0 40px #ff00ff',
    bgColor: 'rgba(0,0,0,0.4)'
  },
  'anime': {
    headlineFont: 'Bangers',
    headlineColor: '#ff6b6b',
    headlineSize: 68,
    headlineShadow: '4px 4px 0 #000000, -2px -2px 0 #000000, 0 0 15px rgba(0,0,0,0.5)',
    bodyFont: 'Bangers',
    bodyColor: '#ff6b6b',
    bodySize: 60,
    bodyShadow: '3px 3px 0 #000000, -1px -1px 0 #000000, 0 0 10px rgba(0,0,0,0.4)',
    bgColor: 'rgba(0,0,0,0.4)'
  },
  '3d-pixar': {
    headlineFont: 'Fredoka One',
    headlineColor: '#ffd93d',
    headlineSize: 64,
    headlineShadow: '3px 3px 4px rgba(0,0,0,0.4), 6px 6px 12px rgba(0,0,0,0.2)',
    bodyFont: 'Fredoka One',
    bodyColor: '#ffd93d',
    bodySize: 56,
    bodyShadow: '2px 2px 3px rgba(0,0,0,0.4), 4px 4px 8px rgba(0,0,0,0.2)',
    bgColor: 'rgba(0,0,0,0.4)'
  },
  'watercolor': {
    headlineFont: 'Pacifico',
    headlineColor: '#5c4033',
    headlineSize: 60,
    headlineShadow: '2px 2px 4px rgba(255,255,255,0.6), 0 0 10px rgba(255,255,255,0.3)',
    bodyFont: 'Pacifico',
    bodyColor: '#5c4033',
    bodySize: 54,
    bodyShadow: '1px 1px 3px rgba(255,255,255,0.6), 0 0 8px rgba(255,255,255,0.3)',
    bgColor: 'rgba(255,255,255,0.4)'
  },
  'minimalist': {
    headlineFont: 'Montserrat',
    headlineColor: '#1a1a1a',
    headlineSize: 56,
    headlineShadow: 'none',
    bodyFont: 'Montserrat',
    bodyColor: '#1a1a1a',
    bodySize: 48,
    bodyShadow: 'none',
    bgColor: 'rgba(255,255,255,0.5)'
  },
  'comic': {
    headlineFont: 'Bangers',
    headlineColor: '#ffff00',
    headlineSize: 72,
    headlineShadow: '5px 5px 0 #000000, -3px -3px 0 #000000, 2px 2px 0 #ffffff',
    bodyFont: 'Bangers',
    bodyColor: '#ffff00',
    bodySize: 64,
    bodyShadow: '3px 3px 0 #000000, -2px -2px 0 #000000, 1px 1px 0 #ffffff',
    bgColor: 'rgba(0,0,0,0.4)'
  },
  'photorealistic': {
    headlineFont: 'Playfair Display',
    headlineColor: '#ffffff',
    headlineSize: 54,
    headlineShadow: '2px 2px 6px rgba(0,0,0,0.5), 4px 4px 15px rgba(0,0,0,0.3)',
    bodyFont: 'Playfair Display',
    bodyColor: '#ffffff',
    bodySize: 48,
    bodyShadow: '1px 1px 4px rgba(0,0,0,0.5), 3px 3px 10px rgba(0,0,0,0.3)',
    bgColor: 'rgba(0,0,0,0.4)'
  },
  'custom': {
    headlineFont: 'Roboto',
    headlineColor: '#ffffff',
    headlineSize: 60,
    headlineShadow: '3px 3px 5px rgba(0,0,0,0.5), 6px 6px 12px rgba(0,0,0,0.25)',
    bodyFont: 'Roboto',
    bodyColor: '#ffffff',
    bodySize: 54,
    bodyShadow: '2px 2px 4px rgba(0,0,0,0.5), 4px 4px 10px rgba(0,0,0,0.25)',
    bgColor: 'rgba(0,0,0,0.4)'
  }
};

const artStyle = data.artStyle || 'synthwave';
const style = artStyleTextMap[artStyle] || artStyleTextMap['synthwave'];
const animationStyle = textAnimationByStyle[artStyle] || '002';
const videoDuration = 5;

const scenes = [];

for (const clip of data.videoClips) {
  const elements = [];

  // Video background
  elements.push({
    type: 'video',
    src: clip.videoUrl,
    duration: videoDuration
  });

  // ============================================================
  // HEADLINE - Native text element with KINETIC ANIMATION
  // Timeline: 0.0s - 1.2s animate in, stays until end with fade-out
  // ============================================================
  const cleanHeadline = sanitizeText(clip.headline);
  if (cleanHeadline) {
    // Determine shadow level (0-3) based on style - enhanced for 3D effect
    let shadowLevel = 2;  // Default medium shadow
    if (style.headlineShadow === 'none') {
      shadowLevel = 0;
    } else if (style.headlineShadow.includes('80px') || style.headlineShadow.includes('40px')) {
      shadowLevel = 3;  // Strong glow (synthwave)
    }

    elements.push({
      type: 'text',
      style: animationStyle,  // Kinetic animation style ID
      text: cleanHeadline,
      start: 0,               // Explicit start time
      duration: videoDuration,
      'fade-out': 0.3,        // Smooth exit transition
      x: 0,
      y: 100,                 // Adjusted for 4:5 canvas (1080x1350)
      width: 1080,
      height: 0,
      settings: {
        'color': style.headlineColor,
        'font-size': `${style.headlineSize}px`,
        'font-family': style.headlineFont,
        'font-weight': 'bold',
        'text-align': 'center',
        'vertical-align': 'top',
        'shadow': shadowLevel,
        'background-color': style.bgColor
      }
    });
  }

  // ============================================================
  // BODY - Native text element with FADE-IN animation
  // v8.3: Changed from kinetic to fade-in ('002') for multi-line body text
  // Timeline: 0.5s start (after headline starts), stays until end
  // ============================================================
  const cleanBodyText = sanitizeText(clip.bodyText);
  if (cleanBodyText) {
    // Determine shadow level (0-3) based on style - same logic as headline
    let bodyShadowLevel = 2;  // Default medium shadow
    if (style.bodyShadow === 'none') {
      bodyShadowLevel = 0;
    } else if (style.bodyShadow.includes('40px') || style.bodyShadow.includes('16px')) {
      bodyShadowLevel = 3;  // Strong glow (synthwave)
    }

    elements.push({
      type: 'text',
      style: '002',               // Fade-in only (works for any text length)
      text: cleanBodyText,
      start: 0.5,                 // Appear 0.5s after slide starts
      duration: videoDuration - 0.5,  // Remain visible until end
      'fade-out': 0.3,            // Smooth exit transition
      x: 0,
      y: 600,                     // Adjusted for 4:5 canvas (1080x1350)
      width: 1080,
      height: 0,
      settings: {
        'color': style.bodyColor,
        'font-size': `${style.bodySize}px`,
        'font-family': style.bodyFont,
        'font-weight': 'bold',
        'text-align': 'center',
        'vertical-align': 'top',
        'shadow': bodyShadowLevel,
        'background-color': style.bgColor
      }
    });
  }

  // ============================================================
  // BRANDING - HTML element with enhanced shadows
  // NOTE: start/fade-in removed - json2video doesn't support these
  //       with position: 'custom'. Branding now appears for full duration.
  // ============================================================
  if (data.branding && data.branding.text) {
    let textShadowCss = '';
    if (style.headlineShadow && style.headlineShadow !== 'none') {
      textShadowCss = `text-shadow: ${style.headlineShadow};`;
    }

    const brandingSize = Math.round(style.headlineSize * 0.7);

    elements.push({
      type: 'html',
      html: `<div style="width: 1080px; display: flex; justify-content: flex-end; padding-right: 30px;">
        <div style="
          font-family: ${style.headlineFont}, sans-serif;
          font-size: ${brandingSize}px;
          color: ${style.headlineColor};
          font-weight: bold;
          background-color: ${style.bgColor};
          ${textShadowCss}
          text-align: center;
          padding: 8px 16px;
          border-radius: 6px;
          opacity: 0.85;
        ">${data.branding.text}</div>
      </div>`,
      duration: videoDuration,    // Full scene duration
      'fade-out': 0.3,            // Smooth exit transition
      position: 'custom',
      x: 0,
      y: 1250                     // Adjusted for 4:5 canvas (1080x1350)
    });
  }

  scenes.push({
    elements,
    transition: {
      style: 'fade',
      duration: 0.5
    }
  });
}

// ============================================================
// BUILD FINAL PAYLOAD WITH OPTIONAL SOUNDTRACK
// ============================================================
const payload = {
  resolution: 'custom',
  width: 1080,
  height: 1350,  // 4:5 ratio for Instagram feed (prevents cropping)
  scenes
};

// Add soundtrack if musicUrl is provided
// Uses loop: -1 (infinite) and duration: -2 (match movie length) to handle any video length
if (data.musicUrl) {
  payload.elements = [
    {
      type: 'audio',
      src: data.musicUrl,
      duration: -2,      // Match entire movie duration
      loop: -1,          // Loop indefinitely
      volume: 0.4,       // Background level (40%) so it doesn't overpower text
      'fade-out': 2      // 2 second fade out at end
    }
  ];
}

// CRITICAL: Pass through videoClips and other data for downstream nodes (email)
return [{
  json: {
    generationId: data.generationId,
    artStyle: data.artStyle,
    recipientEmail: data.recipientEmail,
    branding: data.branding,
    videoClips: data.videoClips,
    totalClips: data.totalClips,
    successCount: data.successCount,
    allSuccess: data.allSuccess,
    originalSlides: data.originalSlides,
    payload,
    payloadJson: JSON.stringify(payload)
  }
}];
