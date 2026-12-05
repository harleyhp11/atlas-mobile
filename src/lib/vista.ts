/* Script de la cookie `atlas-vista` — va inline en el <head> de los dos
   layouts raiz, antes de que pinte nada.

   Escribe en la cookie que arbol le toca a esta ventana segun su ancho real
   (por debajo de 1024 px, el movil), y el proxy la lee en la siguiente
   peticion. Si estamos en una ruta con dos versiones y el servidor mando la
   que no toca —primera visita sin cookie y user-agent engañoso—, recarga
   una vez.

   No hay riesgo de bucle: solo recarga si la cookie quedo escrita, y con la
   cookie escrita el proxy ya responde el arbol correcto. */

export type Vista = 'movil' | 'escritorio';

export const CORTE_MOVIL = 1024;

/* Las rutas con dos versiones y a donde va cada una en el arbol movil: la
   home, la lista de proyectos, la ficha de los seis proyectos de Atlas
   (los del autor de la plantilla no tienen version movil: siguen en la del
   escritorio), los precios (/servicios, que en el escritorio es su pagina
   de precios) y dos que solo existen en el movil:
     · /nosotros (en el escritorio, con la cookie ya escrita, el proxy la
       manda a la home "/");
     · el detalle de cada plan, /servicios/[slug] (en el escritorio no hay
       detalle: el proxy lo manda a su pagina de precios, /servicios).
   El proxy reescribe con esto. */
export const PROYECTOS_MOVIL = ['workup', 'rego-premium', 'utopp', 'fluxa', 'peru-travel', 'polleria-la-lena', 'onefin', 'homy'];

// los seis planes de /servicios con pagina de detalle (solo movil); el
// orden es el de PLANES en components/movil/precios/planes.ts
export const PLANES_MOVIL = ['chatbots', 'menus-digitales', 'paginas-web', 'motion-graphics', 'tarjetas-de-fidelizacion', 'software-a-medida'];

// planes que ya no estan (2026-12): sus enlaces viejos llevan a /servicios
// en vez de un 404 (ver proxy.ts)
export const PLANES_RETIRADOS = ['tienda-online', 'landing-page'];

// planes que cambiaron de nombre (2026-12: «Web corporativa» → «Sitio web» →
// «Páginas web»):
// el enlace viejo lleva al nuevo (ver proxy.ts)
export const PLANES_RENOMBRADOS: Record<string, string> = { 'web-corporativa': 'paginas-web', 'sitio-web': 'paginas-web' };

export function rutaMovil(ruta: string): string | null {
    if (ruta === '/') return '/movil';
    if (ruta === '/projects') return '/movil/proyectos';
    if (ruta === '/servicios') return '/movil/precios';
    if (ruta === '/nosotros') return '/movil/nosotros';
    const s = /^\/servicios\/([^/]+)$/.exec(ruta);
    if (s) return PLANES_MOVIL.includes(s[1]) ? `/movil/precios/${s[1]}` : null;
    const m = /^\/projects\/([^/]+)$/.exec(ruta);
    return m && PROYECTOS_MOVIL.includes(m[1]) ? `/movil/proyectos/${m[1]}` : null;
}

// la misma lista, como expresion para el script del <head>
const RUTAS_DOBLES = `^/(projects(/(${PROYECTOS_MOVIL.join('|')}))?|servicios(/(${PLANES_MOVIL.join('|')}))?|nosotros)?$`;

export function scriptVista(servida: Vista) {
    return `(function(){try{var v=matchMedia('(max-width:${CORTE_MOVIL - 0.02}px)').matches?'movil':'escritorio';document.cookie='atlas-vista='+v+';path=/;max-age=31536000;samesite=lax';if(new RegExp('${RUTAS_DOBLES}').test(location.pathname)&&v!=='${servida}'&&document.cookie.indexOf('atlas-vista='+v)>-1)location.replace(location.href)}catch(e){}})();`;
}
