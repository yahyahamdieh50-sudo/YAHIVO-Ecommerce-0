import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const MEDIA_DIR = path.join(ROOT_DIR, 'src', 'assets', 'media');
const DIST_MEDIA_DIR = path.join(ROOT_DIR, 'dist', 'src', 'assets', 'media');
const POSTER_FILE = 'welcome_presenter_1796155987326.jpg';
const POSTER_PUBLIC_URL = `/src/assets/images/${POSTER_FILE}`;

export type WelcomeVideoLang = 'en' | 'ar';

export interface WelcomeVideoChapter {
  startSec: number;
  endSec: number;
  title: string;
  benefit: string;
  caption: string;
}

export interface WelcomeVideoContent {
  language: WelcomeVideoLang;
  headline: string;
  script: string;
  chapters: WelcomeVideoChapter[];
}

export const WELCOME_VIDEO_CONTENT: Record<WelcomeVideoLang, WelcomeVideoContent> = {
  en: {
    language: 'en',
    headline: 'Meet YAHIVO — Your Complete AI E-Commerce Operating System',
    script:
      'Welcome to YAHIVO Commerce OS! Inside, you can connect Shopify, reply faster across WhatsApp, Instagram, and web chat with catalog-accurate AI, approve ad campaigns safely, and export true net-profit reports—all from one dashboard.',
    chapters: [
      {
        startSec: 0,
        endSec: 4,
        title: '01 · Connected Shopify Command Center',
        benefit: 'Sync live products, variants, orders, and inventory directly from your Shopify store.',
        caption: 'Welcome to YAHIVO Commerce OS! Inside, you can connect Shopify in minutes.',
      },
      {
        startSec: 4,
        endSec: 8,
        title: '02 · Unified Bilingual Customer Inbox',
        benefit: 'Answer WhatsApp, Instagram, Messenger, and web chat with catalog-grounded AI in English & Arabic.',
        caption: 'Reply faster across WhatsApp, Instagram, and web chat with catalog-accurate AI.',
      },
      {
        startSec: 8,
        endSec: 12,
        title: '03 · Human-Approved AI Advertising Studio',
        benefit: 'Generate Meta, Instagram, and Snapchat creatives with mandatory human review and budget caps.',
        caption: 'Generate and approve ad campaigns safely with strict budget guardrails.',
      },
      {
        startSec: 12,
        endSec: 15,
        title: '04 · True Net-Profit Analytics & Exports',
        benefit: 'Track COGS, shipping, fees, and ROAS—and download CSV or PDF executive reports anytime.',
        caption: 'And export true net-profit reports—all from one centralized dashboard.',
      },
    ],
  },
  ar: {
    language: 'ar',
    headline: 'تعرّف على قنطرة — نظام التشغيل الذكي المتكامل لإدارة تجارتك الإلكترونية',
    script:
      'أهلاً بكم في منصة قنطرة! من مكان واحد يمكنك ربط متجر شوبيفاي، الرد الفوري على عملاء واتساب وإنستغرام بالذكاء الاصطناعي، إنشاء حملات إعلانية بموافقتك الكاملة، ومتابعة صافي أرباحك بدقة وتصدير التقارير فوراً.',
    chapters: [
      {
        startSec: 0,
        endSec: 4,
        title: '01 · ربط كامل مع متجر شوبيفاي',
        benefit: 'مزامنة المنتجات والمخزون والطلبات والعملاء مباشرة من متجرك.',
        caption: 'أهلاً بكم في منصة قنطرة! من مكان واحد يمكنك ربط متجر شوبيفاي.',
      },
      {
        startSec: 4,
        endSec: 8,
        title: '02 · صندوق رسائل موحّد وخدمة عملاء ذكية',
        benefit: 'ردود دقيقة بالعربية والإنجليزية عبر واتساب وإنستغرام وماسنجر ودردشة الموقع.',
        caption: 'الرد الفوري على عملاء واتساب وإنستغرام بالذكاء الاصطناعي بدقة عالية.',
      },
      {
        startSec: 8,
        endSec: 12,
        title: '03 · استوديو إعلانات بموافقة بشرية كاملة',
        benefit: 'توليد إعلانات ميتا وإنستغرام وسناب شات مع مراجعة بشرية وسقف ميزانية آمن.',
        caption: 'إنشاء حملات إعلانية احترافية بموافقتك الكاملة قبل أي إنفاق.',
      },
      {
        startSec: 12,
        endSec: 15,
        title: '04 · تقارير صافي الأرباح والتصدير الفوري',
        benefit: 'حساب التكاليف والشحن وعائد الإعلانات وتصدير تقارير CSV وPDF بضغطة زر.',
        caption: 'ومتابعة صافي أرباحك بدقة وتصدير التقارير فوراً.',
      },
    ],
  },
};

function getVideoFilename(lang: WelcomeVideoLang): string {
  return `welcome-${lang}.mp4`;
}

export function getWelcomeVideoFilePath(lang: WelcomeVideoLang): string | null {
  const filename = getVideoFilename(lang);
  const srcPath = path.join(MEDIA_DIR, filename);
  if (fs.existsSync(srcPath)) return srcPath;
  const distPath = path.join(DIST_MEDIA_DIR, filename);
  if (fs.existsSync(distPath)) return distPath;
  return null;
}

export function getWelcomeVideoStatus(lang: WelcomeVideoLang) {
  const filePath = getWelcomeVideoFilePath(lang);
  const content = WELCOME_VIDEO_CONTENT[lang];
  let generatedAt: string | null = null;
  let sizeBytes = 0;

  if (filePath) {
    try {
      const stat = fs.statSync(filePath);
      generatedAt = stat.mtime.toISOString();
      sizeBytes = stat.size;
    } catch {
      // Ignore stat failure
    }
  }

  return {
    available: Boolean(filePath && sizeBytes > 0),
    language: lang,
    streamUrl: `/api/welcome-video/stream/${lang}${generatedAt ? `?v=${encodeURIComponent(generatedAt)}` : ''}`,
    posterUrl: POSTER_PUBLIC_URL,
    headline: content.headline,
    script: content.script,
    chapters: content.chapters,
    generatedAt,
    sizeBytes,
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let inFlightGeneration: Promise<ReturnType<typeof getWelcomeVideoStatus>> | null = null;

export async function generateWelcomeVideo(
  lang: WelcomeVideoLang
): Promise<ReturnType<typeof getWelcomeVideoStatus>> {
  if (inFlightGeneration) {
    return inFlightGeneration;
  }

  inFlightGeneration = (async () => {
    const ai = getGeminiClient();
    const content = WELCOME_VIDEO_CONTENT[lang];
    const posterPath = path.join(ROOT_DIR, 'src', 'assets', 'images', POSTER_FILE);
    const hasPoster = fs.existsSync(posterPath);

    const languageDirective =
      lang === 'ar'
        ? 'The presenter speaks clearly and warmly in natural Modern Standard Arabic with synchronized lip movement, subtle friendly hand gestures, and broadcast studio audio clarity.'
        : 'The presenter speaks clearly, warmly, and enthusiastically in natural English with synchronized lip movement, subtle confident hand gestures, and crisp studio lavalier microphone audio.';

    const videoPrompt =
      `Continue smoothly from this studio office frame. The business founder seated at the oak desk looks directly into the camera with natural eye contact, gentle natural head and hand movement, and warm confident energy. ${languageDirective} ` +
      `She speaks this exact welcome script clearly from start to finish with zero background noise and subtle soft natural office depth-of-field: "${content.script}" ` +
      `Keep the camera steady on a smooth medium close-up tripod shot, natural daylight, realistic skin texture and clothing, no on-screen text overlays or watermarks.`;

    const inputPayload = hasPoster
      ? [
          {
            type: 'image' as const,
            mime_type: 'image/jpeg',
            data: fs.readFileSync(posterPath).toString('base64'),
          },
          {
            type: 'text' as const,
            text: videoPrompt,
          },
        ]
      : videoPrompt;

    const interaction = await ai.interactions.create(
      {
        model: 'gemini-omni-1.2-flash',
        input: inputPayload,
        background: false,
        store: false,
        stream: false,
        response_format: {
          type: 'video',
          aspect_ratio: '16:9',
          duration: '15s',
          resolution: '720p',
        },
      },
      { timeout: 300000 }
    );

    const videoPart = interaction.output_video;
    let videoBuffer: Buffer | null = null;

    if (videoPart?.data) {
      videoBuffer = Buffer.from(videoPart.data, 'base64');
    } else if (videoPart?.uri) {
      const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
      const dlUrl = videoPart.uri.includes('?')
        ? `${videoPart.uri}&key=${encodeURIComponent(apiKey)}`
        : `${videoPart.uri}?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(dlUrl);
      if (!res.ok) {
        throw new Error(`Failed to download generated welcome video (HTTP ${res.status}).`);
      }
      videoBuffer = Buffer.from(await res.arrayBuffer());
    }

    if (!videoBuffer || videoBuffer.length === 0) {
      throw new Error('Gemini video generation completed without returning video data.');
    }

    fs.mkdirSync(MEDIA_DIR, { recursive: true });
    const outPath = path.join(MEDIA_DIR, getVideoFilename(lang));
    fs.writeFileSync(outPath, videoBuffer);

    if (fs.existsSync(path.join(ROOT_DIR, 'dist'))) {
      fs.mkdirSync(DIST_MEDIA_DIR, { recursive: true });
      fs.writeFileSync(path.join(DIST_MEDIA_DIR, getVideoFilename(lang)), videoBuffer);
    }

    return getWelcomeVideoStatus(lang);
  })();

  try {
    return await inFlightGeneration;
  } finally {
    inFlightGeneration = null;
  }
}
