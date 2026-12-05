import { CODIGOS } from '@/components/movil/moneda/moneda';

/* El tipo de cambio del dia para los precios del celular: cuanto vale 1 sol
   en cada moneda de components/movil/moneda/moneda.ts.

   Fuente: la API abierta de Fawaz Ahmed (github.com/fawazahmed0/exchange-api),
   gratis, sin clave ni limite y con licencia CC0: no pide atribucion. Se
   actualiza a diario. Si el CDN principal cae se prueba el espejo.

   El fetch queda en la cache de datos de Next 12 h y la respuesta en la
   CDN 1 h: la API externa se consulta un par de veces al dia, no por
   visita. Si las dos fuentes fallan responde 503 sin cache y el navegador
   se queda en soles (useMoneda.ts). */

const FUENTES = [
    'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/pen.json',
    'https://latest.currency-api.pages.dev/v1/currencies/pen.json',
];

export async function GET() {
    for (const url of FUENTES) {
        try {
            const r = await fetch(url, { next: { revalidate: 43200 } });
            if (!r.ok) continue;
            const d = (await r.json()) as { date?: string; pen?: Record<string, number> };
            if (!d.pen) continue;
            const tasas: Record<string, number> = {};
            for (const c of CODIGOS) {
                const t = c === 'PEN' ? 1 : d.pen[c.toLowerCase()];
                if (typeof t === 'number' && t > 0) tasas[c] = t;
            }
            if (!tasas.USD) continue;
            return Response.json(
                { fecha: d.date ?? '', tasas },
                { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
            );
        } catch {
            // a la siguiente fuente
        }
    }
    return Response.json({ tasas: null }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
