import { z } from 'zod';

const VALID_FILTERS = ['none', 'bw', 'warm', 'vintage', 'vivid', 'cool', 'noir'];
const VALID_STICKER_IDS = [
  'cat-01',
  'cat-02',
  'cat-03',
  'cat-04',
  'cat-05',
  'cat-06',
  'cat-07',
  'cat-08',
  'cat-09',
  'cat-10',
  'cat-11',
  'cat-12',
  'cat-13',
  'cat-14',
  'cat-15',
  'cat-16',
  'cat-shark',
];

const RequestSchema = z.object({
  prompt: z.string().trim().min(1, 'Prompt is required').max(1000, 'Prompt is too long'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1500),
      })
    )
    .max(12)
    .optional()
    .default([]),
  currentState: z
    .object({
      stageBg: z
        .object({
          type: z.string().optional(),
          color: z.string().optional(),
          colors: z.array(z.string()).nullable().optional(),
        })
        .optional(),
      selectedStrip: z
        .object({
          kind: z.string().optional(),
          name: z.string().optional(),
          activePhotoFilter: z.string().optional(),
          activeColor: z
            .object({
              bg: z.string().optional(),
              text: z.string().optional(),
            })
            .optional(),
          x: z.number().optional(),
          y: z.number().optional(),
          scale: z.number().optional(),
          rotation: z.number().optional(),
        })
        .nullable()
        .optional(),
      stickerCount: z.number().optional(),
    })
    .optional(),
});

const SYSTEM_INSTRUCTION = `You are an expert Photobooth & Photo Strip AI Designer inside a 9:16 portrait stage editor (360x640 logical units).
Your job is to interpret the user's creative prompt and output a JSON object that designs their photostrip and stage background.

You MUST respond with ONLY a valid JSON object (no markdown fences) matching this exact structure:
{
  "reply": "A short, friendly 1-2 sentence explanation of the design choices you made.",
  "design": {
    "stageBg": {
      "type": "color" | "gradient" | "svg",
      "color": "#hexcolor (required when type is 'color')",
      "colors": ["#hex1", "#hex2"] (required when type is 'gradient'),
      "svg": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 640' width='360' height='640'>...</svg>" (required when type is 'svg'; use rich, aesthetic vector shapes, gradients, stars, clouds, florals, grids, or patterns that fit 360x640; NO <script>, NO external URLs, NO <foreignObject>)
    },
    "frameColor": {
      "bg": "#hexcolor",
      "text": "#hexcolor (high contrast against bg)"
    } | null,
    "photoFilter": "none" | "bw" | "warm" | "vintage" | "vivid" | "cool" | "noir" | null,
    "stripTransform": {
      "x": number (-160 to 160, optional),
      "y": number (-220 to 220, optional),
      "scale": number (0.5 to 1.4, optional),
      "rotation": number (-30 to 30, optional)
    } | null,
    "clearStickers": boolean,
    "stickers": [
      {
        "stickerId": one of ${JSON.stringify(VALID_STICKER_IDS)},
        "x": number (-140 to 140),
        "y": number (-250 to 250),
        "scale": number (0.6 to 1.5),
        "rotation": number (-35 to 35)
      }
    ],
    "customStickers": [
      {
        "name": "short label",
        "svg": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'>...</svg>",
        "x": number (-140 to 140),
        "y": number (-250 to 250),
        "scale": number (0.6 to 1.5),
        "rotation": number (-35 to 35)
      }
    ]
  }
}

Design guidelines:
- Only change fields relevant to the user's request, or design a cohesive full look when the user asks for a theme/vibe. Set unchanged fields to null (or [] for stickers/customStickers, false for clearStickers).
- When the user asks for a scenic, patterned, or illustrated stage background (e.g. starry sky, cherry blossoms, disco, retro grid, hearts, clouds, ocean, Halloween, Christmas, cinema), use stageBg.type = "svg" with clean, layered SVG artwork sized 360x640. Keep SVGs compact (under ~1500 characters): use <pattern> for repeating motifs (stars, dots, film sprockets, grids) instead of many individual elements.
- When the user asks for a clean color or gradient background, use type "color" or "gradient".
- Only add cat stickers from stickerId if the user asks for cats/cute stickers, OR use customStickers (small 100x100 SVG icons like sparkles, hearts, bows, stars, butterflies) when they ask for decorative elements on the photostrip/stage. Keep stickers near corners/edges of the strip so they don't cover faces (center is around x=0, y=0).
- Ensure all hex colors are valid 6-digit hex strings like #1a1b26.`;

function sanitizeSvg(svg) {
  if (typeof svg !== 'string') return null;
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg') || !trimmed.endsWith('</svg>')) return null;
  // Strip any script tags, event handlers, or foreignObject for safety
  const cleaned = trimmed
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/javascript:/gi, '');
  if (!cleaned.includes('xmlns=')) {
    return cleaned.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return cleaned;
}

function isValidHex(val) {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

function clamp(num, min, max, fallback) {
  const n = Number(num);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeDesign(rawDesign = {}) {
  const out = {};

  if (rawDesign.stageBg && typeof rawDesign.stageBg === 'object') {
    const { type, color, colors, svg } = rawDesign.stageBg;
    if (type === 'svg') {
      const safeSvg = sanitizeSvg(svg);
      if (safeSvg) {
        out.stageBg = { type: 'svg', svg: safeSvg };
      }
    } else if (type === 'gradient' && Array.isArray(colors) && colors.length >= 2) {
      const c1 = isValidHex(colors[0]) ? colors[0].trim() : '#38bdf8';
      const c2 = isValidHex(colors[1]) ? colors[1].trim() : '#2563eb';
      out.stageBg = { type: 'gradient', colors: [c1, c2] };
    } else if (type === 'color' && isValidHex(color)) {
      out.stageBg = { type: 'color', color: color.trim() };
    }
  }

  if (rawDesign.frameColor && typeof rawDesign.frameColor === 'object' && isValidHex(rawDesign.frameColor.bg)) {
    out.frameColor = {
      bg: rawDesign.frameColor.bg.trim(),
      text: isValidHex(rawDesign.frameColor.text) ? rawDesign.frameColor.text.trim() : null,
    };
  }

  if (typeof rawDesign.photoFilter === 'string' && VALID_FILTERS.includes(rawDesign.photoFilter)) {
    out.photoFilter = rawDesign.photoFilter;
  }

  if (rawDesign.stripTransform && typeof rawDesign.stripTransform === 'object') {
    const t = {};
    if (rawDesign.stripTransform.x !== undefined && rawDesign.stripTransform.x !== null) {
      t.x = Math.round(clamp(rawDesign.stripTransform.x, -160, 160, 0));
    }
    if (rawDesign.stripTransform.y !== undefined && rawDesign.stripTransform.y !== null) {
      t.y = Math.round(clamp(rawDesign.stripTransform.y, -220, 220, 0));
    }
    if (rawDesign.stripTransform.scale !== undefined && rawDesign.stripTransform.scale !== null) {
      t.scale = Number(clamp(rawDesign.stripTransform.scale, 0.5, 1.4, 1).toFixed(2));
    }
    if (rawDesign.stripTransform.rotation !== undefined && rawDesign.stripTransform.rotation !== null) {
      t.rotation = Math.round(clamp(rawDesign.stripTransform.rotation, -30, 30, 0));
    }
    if (Object.keys(t).length > 0) {
      out.stripTransform = t;
    }
  }

  out.clearStickers = Boolean(rawDesign.clearStickers);

  if (Array.isArray(rawDesign.stickers)) {
    out.stickers = rawDesign.stickers
      .filter((s) => s && VALID_STICKER_IDS.includes(s.stickerId))
      .slice(0, 6)
      .map((s) => ({
        stickerId: s.stickerId,
        x: Math.round(clamp(s.x, -140, 140, 0)),
        y: Math.round(clamp(s.y, -250, 250, 0)),
        scale: Number(clamp(s.scale, 0.6, 1.5, 1).toFixed(2)),
        rotation: Math.round(clamp(s.rotation, -35, 35, 0)),
      }));
  }

  if (Array.isArray(rawDesign.customStickers)) {
    out.customStickers = rawDesign.customStickers
      .map((s) => {
        const safeSvg = sanitizeSvg(s?.svg);
        if (!safeSvg) return null;
        return {
          name: typeof s.name === 'string' ? s.name.slice(0, 32) : 'AI Sticker',
          svg: safeSvg,
          x: Math.round(clamp(s.x, -140, 140, 0)),
          y: Math.round(clamp(s.y, -250, 250, 0)),
          scale: Number(clamp(s.scale, 0.6, 1.5, 1).toFixed(2)),
          rotation: Math.round(clamp(s.rotation, -35, 35, 0)),
        };
      })
      .filter(Boolean)
      .slice(0, 6);
  }

  return out;
}

/**
 * Generate photostrip & stage background design from user prompt using Gemini AI
 * @route   POST /api/ai/design-photostrip
 * @access  Public
 */
export async function designPhotostrip(req, res, next) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        message: 'Gemini AI is not configured on the server (missing GEMINI_API_KEY).',
      });
    }

    const parsed = RequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues?.[0]?.message || 'Invalid request payload',
      });
    }

    const { prompt, history, currentState } = parsed.data;
    const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
    const candidateModels = [...new Set([primaryModel, 'gemini-2.5-flash-lite', 'gemini-3-flash-preview'])];

    const contents = [
      ...history.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      })),
      {
        role: 'user',
        parts: [
          {
            text: `Current editor state: ${JSON.stringify(currentState || {})}\n\nUser request: ${prompt}`,
          },
        ],
      },
    ];

    const requestBody = JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      contents,
      generationConfig: {
        temperature: 0.75,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    });

    let geminiRes = null;
    let geminiData = null;

    for (const model of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      geminiRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      });
      geminiData = await geminiRes.json();

      if (geminiRes.ok) break;

      const retryable = geminiRes.status === 404 || geminiRes.status === 429 || geminiRes.status === 503;
      if (!retryable) break;
    }

    if (!geminiRes?.ok) {
      const apiMsg = geminiData?.error?.message || 'Gemini API request failed';
      console.error('Gemini API Error:', geminiRes?.status, apiMsg);
      return res.status(geminiRes?.status === 429 ? 429 : 502).json({
        success: false,
        message: apiMsg,
      });
    }

    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return res.status(502).json({
        success: false,
        message: 'Gemini returned an empty response. Please try rephrasing your prompt.',
      });
    }

    let parsedJson;
    try {
      const cleanedText = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      try {
        parsedJson = JSON.parse(cleanedText);
      } catch {
        const firstBrace = cleanedText.indexOf('{');
        const lastBrace = cleanedText.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
          parsedJson = JSON.parse(cleanedText.slice(firstBrace, lastBrace + 1));
        } else {
          throw new Error('No JSON object found');
        }
      }
    } catch (parseErr) {
      console.error('Gemini JSON Parse Error:', parseErr.message, 'Raw:', rawText.slice(0, 300));
      return res.status(502).json({
        success: false,
        message: 'Could not parse AI design response. Please try again.',
      });
    }

    const reply =
      typeof parsedJson.reply === 'string' && parsedJson.reply.trim()
        ? parsedJson.reply.trim()
        : 'Applied your custom AI design to the photostrip and stage!';
    const design = normalizeDesign(parsedJson.design);

    return res.json({
      success: true,
      reply,
      design,
    });
  } catch (err) {
    return next(err);
  }
}
