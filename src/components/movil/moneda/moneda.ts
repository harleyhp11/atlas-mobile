/* Los precios en la moneda de quien visita (pedido de Harley, 2026-12):
   cada pais de Latinoamerica ve su moneda, con el monto aproximado en
   dolares debajo; Ecuador, Panama, El Salvador y el resto del mundo ven
   dolares; Peru sigue en soles. Solo el celular: el escritorio no cambia.

   Los precios BASE siguen siendo los soles de planes.ts / datos.ts. Aqui
   solo se convierten con el tipo de cambio del dia (/api/tasas) y se
   redondean a dos cifras significativas («S/ 900» → «$ 420.000», no
   «$ 419.636»): son referenciales y la nota lo dice.

   Este archivo es PURO (sin React): lo importan planes.ts y los
   componentes de servidor. El estado del navegador (que moneda, las tasas)
   vive en useMoneda.ts. */

export type Moneda = {
    codigo: string;
    simbolo: string;
    /** como se agrupan los miles: «420.000» en Argentina, «420,000» en Mexico */
    locale: string;
    /** en plural y en minusculas: «Precios aproximados en pesos argentinos» */
    nombre: string;
};

/** La moneda en pantalla y sus tasas: cuanto vale 1 sol en ella y en dolares. */
export type Estado = {
    m: Moneda;
    tasa: number;
    /** tasa del dolar, solo si hay que mostrar la linea «≈ US$ …» debajo */
    usd: number | null;
};

const M = (codigo: string, simbolo: string, locale: string, nombre: string): Moneda => ({ codigo, simbolo, locale, nombre });

// los soles se escriben como siempre en el sitio: «S/ 1,200»
export const SOLES = M('PEN', 'S/', 'en-US', 'soles');
export const DOLARES = M('USD', 'US$', 'en-US', 'dólares');

/* Las del selector, en este orden. Venezuela y Cuba van en dolares: alli
   los servicios se cotizan en dolares, no en bolivares ni en pesos cubanos. */
export const MONEDAS: Moneda[] = [
    SOLES,
    DOLARES,
    M('ARS', '$', 'es-AR', 'pesos argentinos'),
    M('BOB', 'Bs', 'es-BO', 'bolivianos'),
    M('BRL', 'R$', 'pt-BR', 'reales'),
    M('CLP', '$', 'es-CL', 'pesos chilenos'),
    M('COP', '$', 'es-CO', 'pesos colombianos'),
    M('CRC', '₡', 'es-CR', 'colones'),
    M('GTQ', 'Q', 'es-GT', 'quetzales'),
    M('HNL', 'L', 'es-HN', 'lempiras'),
    M('MXN', '$', 'es-MX', 'pesos mexicanos'),
    M('NIO', 'C$', 'es-NI', 'córdobas'),
    M('PYG', '₲', 'es-PY', 'guaraníes'),
    M('DOP', 'RD$', 'es-DO', 'pesos dominicanos'),
    M('UYU', '$', 'es-UY', 'pesos uruguayos'),
];
export const CODIGOS = MONEDAS.map((m) => m.codigo);
export const moneda = (codigo: string) => MONEDAS.find((m) => m.codigo === codigo);

/* pais (ISO 3166) → moneda. El que no esta aqui (Ecuador, Panama, El
   Salvador, Puerto Rico, Venezuela, Cuba y el resto del mundo) va en dolares. */
export const MONEDA_DE_PAIS: Record<string, string> = {
    PE: 'PEN',
    AR: 'ARS',
    BO: 'BOB',
    BR: 'BRL',
    CL: 'CLP',
    CO: 'COP',
    CR: 'CRC',
    GT: 'GTQ',
    HN: 'HNL',
    MX: 'MXN',
    NI: 'NIO',
    PY: 'PYG',
    DO: 'DOP',
    UY: 'UYU',
};

/* Si el hosting no dice el pais (en local, o fuera de Vercel/Cloudflare),
   se adivina por la zona horaria del navegador: no pide permisos ni sale
   de la maquina. Una zona que no es de aqui = resto del mundo (dolares). */
const ZONAS: [RegExp, string][] = [
    [/^America\/Lima$/, 'PE'],
    [/^America\/Argentina\//, 'AR'],
    [/^America\/(Buenos_Aires|Catamarca|Cordoba|Jujuy|Mendoza|Rosario)$/, 'AR'],
    [/^America\/La_Paz$/, 'BO'],
    [/^America\/(Sao_Paulo|Fortaleza|Recife|Bahia|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Maceio|Santarem|Noronha|Eirunepe)$/, 'BR'],
    [/^(America\/(Santiago|Punta_Arenas)|Pacific\/Easter)$/, 'CL'],
    [/^America\/Bogota$/, 'CO'],
    [/^America\/Costa_Rica$/, 'CR'],
    [/^America\/Santo_Domingo$/, 'DO'],
    [/^(America\/Guayaquil|Pacific\/Galapagos)$/, 'EC'],
    [/^America\/El_Salvador$/, 'SV'],
    [/^America\/Guatemala$/, 'GT'],
    [/^America\/Tegucigalpa$/, 'HN'],
    [/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)$/, 'MX'],
    [/^America\/Managua$/, 'NI'],
    [/^America\/Panama$/, 'PA'],
    [/^America\/Asuncion$/, 'PY'],
    [/^America\/Montevideo$/, 'UY'],
];
export function paisPorZona(zona: string): string | null {
    if (!zona) return null;
    for (const [re, pais] of ZONAS) if (re.test(zona)) return pais;
    return 'ZZ'; // ninguna de aqui: resto del mundo
}

export const monedaDePais = (pais: string | null | undefined) => (pais ? (MONEDA_DE_PAIS[pais] ?? 'USD') : 'PEN');

/* ---------------------------------------------------------------- numeros */
export const PEN: Estado = { m: SOLES, tasa: 1, usd: null };
export const esSoles = (e: Estado) => e.m.codigo === 'PEN';

/** dos cifras significativas: 419,636 → 420,000; 3,113 → 3,100; 259 → 260 */
export function redondear(n: number) {
    if (n < 100) return Math.max(1, Math.round(n));
    const paso = 10 ** (Math.floor(Math.log10(n)) - 1);
    return Math.round(n / paso) * paso;
}

const formatos = new Map<string, Intl.NumberFormat>();
function fmt(locale: string, n: number) {
    let f = formatos.get(locale);
    if (!f) {
        // 'always': «3.100» y no «3100» (en español no se agrupan 4 cifras por defecto)
        f = new Intl.NumberFormat(locale, { maximumFractionDigits: 0, useGrouping: 'always' } as Intl.NumberFormatOptions);
        formatos.set(locale, f);
    }
    return f.format(n);
}

/** el monto en la moneda en pantalla, ya redondeado */
export const valor = (e: Estado, soles: number) => (esSoles(e) ? soles : redondear(soles * e.tasa));
/** la cifra sin simbolo: «420.000» */
export const cifra = (e: Estado, soles: number) => fmt(e.m.locale, valor(e, soles));
/** con simbolo y espacio duro: «$ 420.000» */
export const monto = (e: Estado, soles: number) => `${e.m.simbolo} ${cifra(e, soles)}`;

/** la linea de abajo: «≈ US$ 260 – 350» (null si no va) */
export function enDolares(e: Estado, desde: number, hasta?: number) {
    if (!e.usd) return null;
    const d = (s: number) => fmt('en-US', redondear(s * e.usd!));
    return `≈ US$ ${d(desde)}${hasta ? ` – ${d(hasta)}` : ''}`;
}

/** para el lector de pantalla: «De 420.000 a 560.000 pesos argentinos, unos 260 a 350 dólares» */
export function rangoLeido(e: Estado, desde: number, hasta: number) {
    const base = `De ${cifra(e, desde)} a ${cifra(e, hasta)} ${e.m.nombre}`;
    if (!e.usd) return base;
    const d = (s: number) => fmt('en-US', redondear(s * e.usd!));
    return `${base}, unos ${d(desde)} a ${d(hasta)} dólares`;
}

/** para el mensaje de WhatsApp: el codigo deja claro de que moneda se habla */
export function rangoMensaje(e: Estado, desde: number, hasta: number) {
    return esSoles(e) ? `S/ ${cifra(e, desde)} – ${cifra(e, hasta)}` : `${e.m.codigo} ${cifra(e, desde)} – ${cifra(e, hasta)} aprox.`;
}

// [CONFIRMAR copy con Harley]
export function notaPrecios(e: Estado, notaSoles: string) {
    if (esSoles(e)) return notaSoles;
    return `Precios aproximados en ${e.m.nombre}, convertidos desde soles con el tipo de cambio del día. El monto final depende del alcance, las integraciones y el contenido de cada proyecto.`;
}

/* El script del <head>: si quien visita NO va a ver soles, esconde los
   precios (los [data-precio]) hasta que lleguen las tasas, para que no se
   vea «S/ 900» y un instante despues «$ 420.000». useMoneda.ts quita la
   marca al terminar; si algo falla, se quita sola a los 2,5 s y queda en
   soles. Misma logica que useMoneda.ts, en chico. */
export const SCRIPT_MONEDA = `(function(){try{var c=document.cookie,o=/(?:^|; )atlas-moneda=([^;]*)/.exec(c),p=/(?:^|; )atlas-pais=([^;]*)/.exec(c),z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}var s=o?o[1]==='PEN':p?p[1]==='PE':(!z||z==='America/Lima');if(!s){var d=document.documentElement;d.setAttribute('data-moneda-espera','');setTimeout(function(){d.removeAttribute('data-moneda-espera')},2500)}}catch(e){}})();`;
