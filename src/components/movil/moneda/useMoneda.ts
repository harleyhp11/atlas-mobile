'use client';

import { useSyncExternalStore } from 'react';
import { CODIGOS, moneda, monedaDePais, paisPorZona, PEN, type Estado } from './moneda';

/* El estado de la moneda en el navegador, compartido por todos los precios
   de la pagina (un solo store, sin contexto: los precios viven en arboles
   distintos, servidor y cliente mezclados).

   Que moneda se muestra, en este orden:
     1. la que la persona eligio en el selector (cookie atlas-moneda, un año);
     2. la del pais que manda el hosting (cookie atlas-pais, la pone
        proxy.ts con la cabecera de Vercel o de Cloudflare);
     3. la del pais de su zona horaria (moneda.ts, paisPorZona);
     4. soles.

   El servidor siempre pinta soles (getServerSnapshot = PEN) y la hidratacion
   tambien; recien despues, al suscribirse el primer precio, se decide la
   moneda y se piden las tasas. Mientras tanto el script del <head> tiene
   los precios escondidos (data-moneda-espera), asi que no se ve el cambio.

   Las tasas salen de /api/tasas (el tipo de cambio del dia) y se guardan
   12 h en localStorage: al pasar de pagina el precio ya sale convertido. */

const COOKIE_ELEGIDA = 'atlas-moneda';
const CLAVE_TASAS = 'atlas-tasas';
const VIGENCIA = 12 * 3600 * 1000;

type Tasas = { fecha: string; tasas: Record<string, number> };

let estado: Estado = PEN;
let iniciado = false;
const subs = new Set<() => void>();

function emitir(e: Estado) {
    estado = e;
    subs.forEach((f) => f());
}

function listo() {
    document.documentElement.removeAttribute('data-moneda-espera');
}

const leerCookie = (n: string) => new RegExp(`(?:^|; )${n}=([^;]*)`).exec(document.cookie)?.[1];

function codigoInicial() {
    const elegida = leerCookie(COOKIE_ELEGIDA);
    if (elegida && CODIGOS.includes(elegida)) return elegida;
    const pais = leerCookie('atlas-pais');
    if (pais) return monedaDePais(pais);
    let zona = '';
    try {
        zona = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {}
    return monedaDePais(paisPorZona(zona));
}

async function tasas(): Promise<Tasas | null> {
    try {
        const c = JSON.parse(localStorage.getItem(CLAVE_TASAS) || 'null');
        if (c?.tasas && Date.now() - c.t < VIGENCIA) return c;
    } catch {}
    try {
        const r = await fetch('/api/tasas');
        if (!r.ok) return null;
        const d = (await r.json()) as Tasas;
        if (!d?.tasas) return null;
        try {
            localStorage.setItem(CLAVE_TASAS, JSON.stringify({ ...d, t: Date.now() }));
        } catch {}
        return d;
    } catch {
        return null;
    }
}

async function aplicar(codigo: string) {
    const m = moneda(codigo);
    if (!m || codigo === 'PEN') {
        emitir(PEN);
        return;
    }
    const t = await tasas();
    const tasa = t?.tasas[codigo];
    const usd = t?.tasas.USD;
    // sin tasas (red caida, API caida) se queda en soles: mejor eso que un
    // monto inventado
    if (!tasa || !usd) {
        emitir(PEN);
        return;
    }
    emitir({ m, tasa, usd: codigo === 'USD' ? null : usd });
}

function suscribir(f: () => void) {
    subs.add(f);
    if (!iniciado) {
        iniciado = true;
        aplicar(codigoInicial()).finally(listo);
    }
    return () => {
        subs.delete(f);
    };
}

export function useMoneda(): Estado {
    return useSyncExternalStore(
        suscribir,
        () => estado,
        () => PEN
    );
}

/** el selector: guarda la eleccion un año y cambia todos los precios */
export function elegirMoneda(codigo: string) {
    if (!CODIGOS.includes(codigo)) return;
    document.cookie = `${COOKIE_ELEGIDA}=${codigo}; path=/; max-age=31536000; samesite=lax`;
    return aplicar(codigo);
}
