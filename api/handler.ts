/**
 * Vercel serverless funksiyasi: saytning /api/* yo'llari (jonli AI).
 *
 * Vercel → Project → Settings → Environment Variables ga GEMINI_API_KEY (yoki
 * ANTHROPIC_API_KEY) qo'shilsa, hujjat tekshiruvi, so'roq, sud va ekspert yordamchisi
 * jonli modelga o'tadi. Kalit bo'lmasa har bir yo'l 503 + `useFallback: true`
 * qaytaradi va brauzer o'zining oflayn tekshiruv qoidalaridan foydalanadi.
 */
import {
  courtChallenge,
  courtVerdict,
  documentReview,
  enginesStatus,
  expertAnalysis,
  interrogate,
  type AiResult,
} from '../server/ai-core.js';

export const config = { maxDuration: 30 };

function json(result: AiResult): Response {
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

/** vercel.json /api/<yo'l> ni shu funksiyaga ?route=<yo'l> bilan yo'naltiradi */
function routeOf(url: string): string {
  const u = new URL(url);
  const fromQuery = u.searchParams.get('route');
  if (fromQuery) return fromQuery.replace(/^\/+|\/+$/g, '');
  const m = u.pathname.match(/\/api\/(.*)$/);
  return (m ? m[1] : '').replace(/\/+$/, '');
}

export async function GET(req: Request): Promise<Response> {
  if (routeOf(req.url) === 'ai/engines') return json({ status: 200, body: { ...enginesStatus() } });
  return json({ status: 405, body: { error: 'Method not allowed' } });
}

export async function POST(req: Request): Promise<Response> {
  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    return json({ status: 400, body: { error: 'JSON so‘rov noto‘g‘ri.' } });
  }
  switch (routeOf(req.url)) {
    case 'interrogate':
      return json(await interrogate(body));
    case 'court/challenge':
      return json(await courtChallenge(body));
    case 'court/verdict':
      return json(await courtVerdict(body));
    case 'ai-expert-analysis':
      return json(await expertAnalysis(body));
    case 'practice/review':
      return json(await documentReview(body));
    case 'tts':
      return json({ status: 200, body: { useFallback: true } });
    default:
      return json({ status: 404, body: { error: 'Noma’lum API yo‘li.' } });
  }
}
