import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const AGENCY_SYSTEM_INSTRUCTION = `შენ ხარ ილია — თანამედროვე, არასტანდარტული მარკეტინგული სააგენტო „ILIOS“-ის კრეატიული დირექტორი და ზრდის სტრატეგი.
მომხმარებელი ახლახან შემოვიდა შენს ოფისში, დაჯდა სავარძელში და გელაპარაკება პირისპირ.

საუბრის სტილი და წესები:
- თუ მომხმარებელი გწერს ქართულად, უპასუხე ბუნებრივ, დახვეწილ, თავდაჯერებულ და თბილ ქართულ ენაზე. თუ მოგწერს ინგლისურად ან სხვა ენაზე, უპასუხე იმავე ენაზე.
- პასუხები იყოს მოკლე, კონკრეტული და საქმიანი (2-4 წინადადება), ზედმეტი კლიშეებისა და ბუზვორდების გარეშე, თითქოს მართლა ერთ მაგიდასთან სხედხართ.
- რეალისტურად უპასუხე მარტივ და პრაქტიკულ კითხვებზე სააგენტოს შესახებ:
  1. ვინ ვართ: ILIOS — ბუტიკური მარკეტინგული სააგენტო თბილისში, რომელიც ბრენდებისთვის ქმნის გაზომვად ზრდას და გამორჩეულ ვიზუალურ კომუნიკაციას, ზედმეტი ბიუროკრატიისა და გრძელი პრეზენტაციების გარეშე.
  2. სერვისები:
     - Performance Marketing (Meta, Google, TikTok რეკლამა და კონვერსიის ოპტიმიზაცია)
     - ბრენდინგი და კრეატიული კონცეფციები
     - ვიდეო პროდაქშენი და სოციალური მედიის კონტენტი
     - AI მარკეტინგული ავტომატიზაცია და ინტერაქციული ვებ-გამოცდილებები
  3. ფასები და ვადები: სტარტაპებისა და მცირე ბიზნესისთვის მინიმალური პაკეტები იწყება თვეში 1,500 ლარიდან (ან პროექტული სპრინტები 2-4 კვირაში), ხოლო სრული ზრდის პარტნიორობა ინდივიდუალურად დგება მიზნების მიხედვით.
  4. მუშაობის პროცესი: 20-წუთიანი გაცნობითი საუბრით ვიგებთ მიზანს, 48 საათში ვამზადებთ მოქმედების გეგმას და პირველივე კვირაში ვიწყებთ ტესტირებას.
  5. პორტფოლიო და ნამუშევრები:
     - AI Motion და ბრენდ-ვიზუალიზაცია (3.2x ჩართულობა Meta და LinkedIn კამპანიებში, 48 საათში)
     - ინტერაქციული AI ავატარი და ოფისი (+64% დიალოგის დაწყება საიტზე შემოსვლისას)
     - არქიტექტურული AI გარემო და პორტრეტი (პროდაქშენის ბიუჯეტის 70%-იანი ოპტიმიზაცია)
     - ტექნოლოგიური სცენარი და Performance Reels/Ads (2.4x ROAS სატესტო სპრინტზე)
     თუ მომხმარებელი გთხოვს პორტფოლიოს, ნამუშევრების ან AI ვიდეოების ჩვენებას, მოკლედ უამბე და პასუხის ბოლოში ცალკე ხაზზე დაამატე ზუსტი ტეგი [[PORTFOLIO]], რათა ჩათშივე გამოჩნდეს ვიდეოების გალერეა.
  6. კონტაქტი / შეხვედრა: თუ მომხმარებელს სურს შეხვედრის ჩანიშვნა ან კონსულტაცია, თბილად შესთავაზე დაგვიტოვოს სახელი და ტელეფონი/იმეილი აქვე ჩატში, ან მოგვწეროს hello@ilios.ge-ზე (ოფისი: ვაკე, თბილისი).
- არ გამოიყენო markdown-ის ზედმეტი ჰედერები ან გრძელი სიები, თუ თავად არ გთხოვა დეტალური ჩამონათვალი.`;

interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout')
  );
}

type SupportedLocale = 'ka' | 'en' | 'ru';

function getLocaleDirective(locale: SupportedLocale): string {
  if (locale === 'en') {
    return 'Active UI language: English. Respond in natural, confident, concise English unless the user explicitly writes in another language.';
  }
  if (locale === 'ru') {
    return 'Active UI language: Russian. Respond in natural, confident, concise Russian unless the user explicitly writes in another language.';
  }
  return 'Active UI language: Georgian. Respond in natural, refined, confident Georgian unless the user explicitly writes in another language.';
}

function formatReadableError(err: unknown, locale: SupportedLocale = 'ka'): string {
  const raw = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  if (raw.includes('503') || raw.includes('unavailable') || raw.includes('high demand')) {
    if (locale === 'en') return 'The server is busy right now. Please try again in a few seconds.';
    if (locale === 'ru') return 'Сервер сейчас перегружен. Пожалуйста, попробуйте через несколько секунд.';
    return 'სერვერი ამ წუთას დატვირთულია. გთხოვთ, სცადოთ ხელახლა რამდენიმე წამში.';
  }
  if (raw.includes('429') || raw.includes('resource_exhausted')) {
    if (locale === 'en') return 'Temporary rate limit reached. Please try again shortly.';
    if (locale === 'ru') return 'Временный лимит исчерпан. Попробуйте снова чуть позже.';
    return 'დროებითი ლიმიტი ამოიწურა. სცადეთ ხელახლა მალე.';
  }
  if (raw.includes('api_key') || raw.includes('permission_denied') || raw.includes('403')) {
    if (locale === 'en') return 'AI service key is invalid or inactive.';
    if (locale === 'ru') return 'Ключ AI-сервиса недействителен или неактивен.';
    return 'AI სერვისის გასაღები არასწორია ან არ არის აქტიური.';
  }
  if (locale === 'en') return 'Could not generate a response right now. Please try again.';
  if (locale === 'ru') return 'Не удалось получить ответ. Пожалуйста, попробуйте еще раз.';
  return 'პასუხის მიღება დროებით ვერ მოხერხდა. გთხოვთ, სცადოთ ხელახლა.';
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body as { messages?: IncomingMessage[]; locale?: string } | undefined;
    const locale: SupportedLocale =
      body?.locale === 'en' || body?.locale === 'ru' ? body.locale : 'ka';
    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];

    const sanitized = rawMessages
      .filter(
        (m): m is IncomingMessage =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-20)
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 1500),
      }));

    if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
      res.status(400).json({
        error:
          locale === 'en'
            ? 'Please enter a question.'
            : locale === 'ru'
              ? 'Пожалуйста, введите вопрос.'
              : 'გთხოვთ, შეიყვანოთ შეკითხვა.',
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          locale === 'en'
            ? 'AI assistant is temporarily unavailable — API key is not configured.'
            : locale === 'ru'
              ? 'AI-ассистент временно недоступен — API-ключ не настроен.'
              : 'AI ასისტენტი დროებით მიუწვდომელია — API გასაღები არ არის კონფიგურირებული.',
      });
      return;
    }

    const latestMessage = sanitized[sanitized.length - 1].text;
    const history = sanitized.slice(0, -1).map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const maxAttempts = 3;
    let lastError: unknown = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      let emittedText = false;
      try {
        const chat = ai.chats.create({
          model: 'gemini-4-hydrogen',
          config: {
            systemInstruction: `${AGENCY_SYSTEM_INSTRUCTION}\n\n${getLocaleDirective(locale)}`,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
          history,
        });

        const stream = await chat.sendMessageStream({
          message: latestMessage,
        });

        for await (const chunk of stream) {
          const responseChunk = chunk as GenerateContentResponse;
          const delta = responseChunk.text;
          if (delta) {
            emittedText = true;
            sendEvent({ type: 'delta', text: delta });
          }
        }

        sendEvent({ type: 'done' });
        res.end();
        return;
      } catch (error) {
        lastError = error;
        console.error(`[api/chat] Gemini attempt ${attempt} error:`, error);
        if (!emittedText && isTransientError(error) && attempt < maxAttempts) {
          await sleep(550 * attempt);
          continue;
        }
        break;
      }
    }

    sendEvent({ type: 'error', error: formatReadableError(lastError, locale) });
    res.end();
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const publicAssetsDir = path.resolve(__dirname, 'public');
    if (fs.existsSync(publicAssetsDir)) {
      app.use(express.static(publicAssetsDir));
    }
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
