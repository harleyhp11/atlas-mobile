import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { PLANES_RENOMBRADOS, PLANES_RETIRADOS, rutaMovil } from '@/lib/vista';

/* La home y los proyectos tienen dos arboles en la misma URL:
     · (sitio)/... — el escritorio de siempre, desde 1024 px;
     · (movil)/movil/... — la version de celular y tablet, por debajo:
       "/" → /movil, "/projects" → /movil/proyectos, la ficha de cada
       proyecto de Atlas → /movil/proyectos/[slug], "/servicios" (los
       precios) → /movil/precios, el detalle de cada plan
       "/servicios/[slug]" → /movil/precios/[slug] y "/nosotros" →
       /movil/nosotros.

   /nosotros y el detalle de cada plan no tienen version de escritorio: con
   la cookie `atlas-vista=escritorio` se REDIRIGEN (307), /nosotros a la home
   "/" (sin #about: en el escritorio About se monta tarde, despues del
   preloader, y el ancla no existe al cargar) y el plan a la pagina de
   precios del escritorio, "/servicios"; sin esto darian 404. Sin cookie NO
   se redirige: se sirve la version movil y, si era un escritorio, el script
   del <head> escribe la cookie y recarga una vez (las dos estan en
   RUTAS_DOBLES), y recien ahi llega el 307. Asi un iPad que se anuncia como
   Mac no pierde la pagina, y no hay bucle. Un slug de plan que no existe no
   tiene destino (rutaMovil da null): sigue de largo y cae en el 404 global.

   Aqui se decide cual responde sin que el navegador vea otra URL (es un
   rewrite, no un redirect). Manda la cookie `atlas-vista`, que escribe el
   script del <head> de los dos layouts con el ancho REAL de la ventana. En
   la primera visita no hay cookie y se adivina por Client Hints y
   user-agent; si la apuesta falla —un iPad que se anuncia como Mac, una
   ventana de escritorio estrecha—, ese script corrige la cookie y recarga
   una sola vez (ver src/lib/vista.ts).

   Antes este archivo mandaba a TODO visitante de celular, en cualquier ruta,
   a un sitio externo que venia con la plantilla. */

const UA_MOVIL = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i;
const PLAN = /^\/servicios\/[^/]+$/;

/* El pais de quien visita, para los precios en su moneda (components/movil/
   moneda): Vercel y Cloudflare lo mandan en una cabecera. Se guarda un dia
   en la cookie atlas-pais, que lee el navegador. Sin cabecera (en local u
   otro hosting) no se pone nada y el navegador usa su zona horaria. */
function conPais(request: NextRequest, res: NextResponse) {
    const pais = (request.headers.get('x-vercel-ip-country') || request.headers.get('cf-ipcountry') || '').toUpperCase();
    // «XX» (desconocido) y «T1» (Tor) no son paises
    if (/^[A-Z]{2}$/.test(pais) && pais !== 'XX' && request.cookies.get('atlas-pais')?.value !== pais) {
        res.cookies.set('atlas-pais', pais, { path: '/', maxAge: 86400, sameSite: 'lax' });
    }
    return res;
}

export function proxy(request: NextRequest) {
    return conPais(request, decidir(request));
}

function decidir(request: NextRequest): NextResponse {
    const ruta = request.nextUrl.pathname;
    // un plan que ya no existe (Tienda online, Landing page): a todos los planes
    if (PLANES_RETIRADOS.some((s) => ruta === `/servicios/${s}`)) {
        return NextResponse.redirect(new URL('/servicios', request.url), 307);
    }
    // un plan que cambio de nombre (Web corporativa → Páginas web): a su slug nuevo
    const nuevo = PLANES_RENOMBRADOS[ruta.replace(/^\/servicios\//, '')];
    if (nuevo && ruta.startsWith('/servicios/')) {
        return NextResponse.redirect(new URL(`/servicios/${nuevo}`, request.url), 308);
    }
    const destino = rutaMovil(ruta);
    if (!destino) return NextResponse.next();

    const vista = request.cookies.get('atlas-vista')?.value;
    const esMovil = vista
        ? vista === 'movil'
        : request.headers.get('sec-ch-ua-mobile') === '?1' ||
          UA_MOVIL.test(request.headers.get('user-agent') || '');

    // /nosotros y el detalle de cada plan solo existen en el movil
    const soloMovil = ruta === '/nosotros' || PLAN.test(ruta);
    if (!esMovil && soloMovil && vista === 'escritorio') {
        // el escritorio no tiene detalle de plan: a su pagina de precios
        return NextResponse.redirect(new URL(ruta === '/nosotros' ? '/' : '/servicios', request.url), 307);
    }

    // sin cookie, las que solo existen en el movil tambien van alla (ver arriba)
    if (esMovil || soloMovil) {
        const url = request.nextUrl.clone();
        url.pathname = destino;
        return NextResponse.rewrite(url);
    }
    return NextResponse.next();
}

// Solo estas rutas tienen dos versiones (ver rutaMovil); el resto ni pasa por
// aqui. Tiene que ser una lista literal: Next la lee al compilar.
export const config = {
    matcher: ['/', '/projects', '/projects/:slug', '/servicios', '/servicios/:slug', '/nosotros'],
};
