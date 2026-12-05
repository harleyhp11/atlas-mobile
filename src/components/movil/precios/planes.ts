import { GRUPOS, LEYENDA_TIPO, NOTA_LEGAL, PLANES as PLANES_ESCRITORIO, type Plan, type TipoServicio } from '@/app/(sitio)/servicios/datos';
import { PLANES_MOVIL } from '@/lib/vista';
import { PRECIO_ENTRADA, whatsapp, type EscenaServicio } from '../datos';
import { cifra, PEN, rangoLeido, rangoMensaje, type Estado } from '../moneda/moneda';
import { ETAPAS, GARANTIAS } from '../nosotros/equipo';

/* Los datos de /servicios en el movil: la lista (#planes) y el detalle de cada
   plan (/servicios/[slug]).

   Los precios, plazos e "incluye" NO se copian: se importan de
   (sitio)/servicios/datos.ts, que ya es la segunda copia de la landing (ver
   su cabecera). Si suben una tarifa alla, aqui cambia sola. Este archivo solo
   agrega lo que el escritorio no tiene: slug, material, foto, escena, la
   explicacion de cada "incluye", las partes de ejemplo y los mensajes.

   Las frases de home/Preguntas.tsx van copiadas literal (FRASES): ese modulo
   es 'use client' y no exporta PREGUNTAS; importarlo desde un componente de
   servidor lo convertiria en referencia de cliente.

   FOTOS: Directorio de Fotos de WordPress, CC0 (las mismas de la home, ver
   home/negocios/escenarios.ts):
     · restaurante   — Preeti Shah        wordpress.org/photos/photo/712696f7c5/
     · turismo       — andyav             wordpress.org/photos/photo/66769cff70/
     · inmobiliaria  — Hilaludin Wahid    wordpress.org/photos/photo/32463b780f/
     · distribuidora — allureconsulting   wordpress.org/photos/photo/4496439c89/
   Son ambiente, no clientes: alt vacio y nunca un rotulo de cliente. */

export { GRUPOS, LEYENDA_TIPO, NOTA_LEGAL, ETAPAS, GARANTIAS };
export type { Plan, TipoServicio };

/* Los seis planes del celular (2026-12, pedido de Harley): Tienda online
   pasa a «Chatbots y automatizaciones», Landing page a «Menús digitales
   interactivos», y se suman «Motion graphics» y «Tarjetas de fidelización».
   El escritorio NO cambia: sigue con sus cuatro planes de datos.ts.

   Software sale de alla tal cual; la Web corporativa tambien, pero en el
   celular se llama «Páginas web» (pedido de Harley). Chatbots arranca en
   S/ 900 (Harley) con el tope y el plazo de la Tienda, y Menús va con los
   de la Landing (Harley: «mantener los rangos viejos»); Motion y Tarjetas van «Se cotiza» hasta
   que haya montos. Los textos nuevos son [CONFIRMAR copy con Harley].

   `aMedida` se deduce del precio (sin rango «S/ x – y» = a medida). */
const [TIENDA, LANDING, WEB, SOFTWARE] = PLANES_ESCRITORIO;

const PLANES_BASE: Omit<Plan, 'numero'>[] = [
    {
        nombre: 'Chatbots',
        coda: 'y automatizaciones.',
        descripcion:
            'Un asistente que responde tu WhatsApp al instante, de día y de noche. Toma pedidos, agenda citas y te pasa la conversación cuando hace falta una persona.',
        precio: 'S/ 900 – 1,200', // Harley: «desde 900»; el tope es el de la Tienda [CONFIRMAR con Harley]
        precioNota: 'Depende de cuántas tareas automatice.',
        entrega: TIENDA.entrega,
        incluye: [
            'Responde tu WhatsApp las 24 horas',
            'Entrenado con tus precios, horarios y preguntas frecuentes',
            'Registra pedidos, reservas o citas por su cuenta',
            'Te pasa la conversación cuando hace falta una persona',
        ],
        cta: 'Empezar mi chatbot',
    },
    {
        nombre: 'Menús digitales',
        coda: 'interactivos.',
        descripcion:
            'Tu carta con fotos y precios en el celular de tus clientes: la abren con un QR, eligen y te piden por WhatsApp con el pedido ya armado.',
        precio: LANDING.precio,
        precioNota: 'Depende del número de platos y del nivel de animación.',
        entrega: LANDING.entrega,
        incluye: [
            'Carta con foto, precio y descripción de cada plato',
            'Código QR listo para mesas, vitrina o empaques',
            'Botón de pedido directo a tu WhatsApp',
            'Capacitación para que edites precios y platos tú mismo',
        ],
        cta: 'Empezar mi menú',
    },
    { ...WEB, nombre: 'Páginas web', coda: 'completas.' },
    {
        nombre: 'Motion graphics',
        coda: 'para tus redes.',
        descripcion:
            'Videos animados con tu marca que detienen el scroll: para Reels, TikTok, tus anuncios o la portada de tu web.',
        precio: 'Se cotiza',
        precioNota: 'Depende de la duración y del estilo de animación.',
        entrega: 'A coordinar',
        incluye: [
            'Guion y storyboard antes de animar',
            'Animación con tu logo, colores y tipografías',
            'Versiones para Reels, TikTok y YouTube',
            'Música y voz en off',
        ],
        cta: 'Empezar mi video',
    },
    {
        nombre: 'Tarjetas de fidelización',
        coda: 'digitales.',
        descripcion:
            'Tu tarjeta de sellos ya no se pierde: vive en la billetera del celular de tu cliente, suma un sello en cada compra y le avisa cuando gana su premio.',
        precio: 'Se cotiza',
        precioNota: 'Depende de tus premios y de cuántos locales tengas.',
        entrega: 'A coordinar',
        incluye: [
            'Tarjeta de sellos con tu marca en la billetera del celular',
            'Tus clientes la agregan escaneando un QR',
            'Sellas cada compra desde tu celular',
            'Avisos de premios y promociones en su pantalla',
        ],
        cta: 'Empezar mi tarjeta',
    },
    SOFTWARE,
];
export const PLANES: Plan[] = PLANES_BASE.map((p, k) => ({
    ...p,
    numero: String(k + 1).padStart(2, '0'),
    aMedida: p.aMedida ?? rango(p as Plan) === null,
}));

export type SlugPlan =
    | 'chatbots'
    | 'menus-digitales'
    | 'paginas-web'
    | 'motion-graphics'
    | 'tarjetas-de-fidelizacion'
    | 'software-a-medida';
export type Material = 'hueso' | 'niebla' | 'grafito' | 'carbon';
export type IconoIncluye =
    | 'whatsapp'
    | 'qr'
    | 'lapiz'
    | 'pluma'
    | 'sobre'
    | 'megafono'
    | 'grafico'
    | 'blog'
    | 'arroba'
    | 'lupa'
    | 'documento'
    | 'capas'
    | 'enchufe'
    | 'salvavidas'
    | 'calendario'
    | 'persona'
    | 'plato'
    | 'paleta'
    | 'nota'
    | 'tarjeta'
    | 'sello'
    | 'campana';
export type Detalle = {
    slug: SlugPlan;
    plan: Plan; // PLANES[i]
    i: number;
    corto: string; // selector y pestañas
    titulo: string; // nombre completo: SEO, mensajes, «Te conviene…»
    material: Material;
    foto: { src: string; mini: string; w: number; h: number; pos: string };
    // el fondo abstracto de su tarjeta en el bento (Unsplash, licencia libre)
    fondo: { src: string; pos: string };
    escena: EscenaServicio;
    paraTi: [string, string, string];
    // 'whatsapp' = no hay plan para eso: abre WhatsApp con `msj`
    mejorOtro: { texto: string; a: SlugPlan | 'whatsapp'; msj?: string }[];
    /* paralelo a plan.incluye: misma posicion, mismo item */
    incluye: {
        figura?: { antes?: string; valor: string; cuenta?: number; unidad?: string };
        icono?: IconoIncluye;
        explica: string; // una linea: el titulo (dato literal) ya dice que es
    }[];
    dentro: {
        titular: string;
        destacar: string;
        // solo el software: su escena es generica y la hoja dice que piezas
        // podria tener. Los otros tres planes tienen su propia maqueta, que
        // ya muestra sus partes
        modulos?: { cabecera: string; partes: { t: string; d: string }[]; nota: string };
    };
    ejes: [string, string] | null; // extremos de la barra de rango (null = a medida)
    // slug de PROYECTOS (proyectos/proyectos.ts). Sin proyecto parecido, la
    // seccion «Algo parecido que hicimos» no sale
    proyecto?: string;
    proyectoLinea?: string;
    extras: string[]; // nombres EXACTOS de GRUPOS
    /* como se MUESTRA un extra en este plan, si su nombre de GRUPOS confunde
       aqui (el nombre exacto sigue siendo la clave) */
    etiquetas?: Record<string, string>;
    pedido: string; // ultima palabra de «¿Empezamos tu …?»
};

const SALUDO = 'Hola Atlas 👋';

/* Literales de home/Preguntas.tsx (y dos de otros archivos, anotados) */
export const FRASES = {
    nadaSinVerlo: 'Nada se publica sin que lo veas.', // PREGUNTAS[2]
    despues: '30 días de soporte incluidos, atención directa por WhatsApp y capacitación para que administres tu web.', // PREGUNTAS[3]
    sistemas: 'Sistemas, apps y automatizaciones con IA', // de PREGUNTAS[4] [CONFIRMAR copy con Harley]
    directo: 'Hablas directo con quien diseña y programa.', // home/Ventajas.tsx
    tuIdea: 'Cuéntanos tu idea por WhatsApp.', // de nosotros/Cierre.tsx [CONFIRMAR copy con Harley]
};

export const DETALLES: Detalle[] = [
    {
        slug: 'chatbots',
        plan: PLANES[0],
        i: 0,
        corto: 'Chatbots',
        titulo: 'Chatbots y automatizaciones',
        material: 'hueso',
        fondo: { src: '/assets/movil/precios/fondos/tienda.webp', pos: '50% 40%' },
        // manos con el celular (CC0, WordPress Photo Directory, foto 225436)
        foto: { src: '/assets/movil/precios/chatbots.webp', mini: '/assets/movil/precios/chatbots-mini.webp', w: 800, h: 1000, pos: '50% 55%' },
        escena: 'flujo',
        // [CONFIRMAR copy con Harley] (todo el plan es nuevo)
        paraTi: [
            'Te escriben de noche o en domingo y nadie contesta.',
            'Respondes las mismas preguntas todos los días.',
            'Anotas pedidos, reservas o citas a mano.',
        ],
        mejorOtro: [
            { texto: '¿Quieres que vean tu carta con fotos y precios?', a: 'menus-digitales' },
            { texto: '¿Necesitas un sistema completo para tu operación?', a: 'software-a-medida' },
        ],
        incluye: [
            { figura: { valor: '24/7' }, explica: 'Nadie se queda sin respuesta, ni de noche ni en feriado.' },
            { icono: 'documento', explica: 'Contesta con tus datos, no con respuestas genéricas.' },
            { icono: 'calendario', explica: 'El pedido o la cita quedan anotados sin que muevas un dedo.' },
            { icono: 'persona', explica: 'Si el cliente necesita a alguien, te avisa y tú sigues la conversación.' },
        ],
        dentro: {
            titular: 'Responde, agenda y te avisa.',
            destacar: 'avisa.',
        },
        ejes: ['Menos tareas', 'Más tareas'],
        extras: ['Integraciones', 'Analítica y medición', 'Capacitación', 'Mantenimiento mensual'],
        pedido: 'chatbot',
    },
    {
        slug: 'menus-digitales',
        plan: PLANES[1],
        i: 1,
        corto: 'Menús',
        titulo: 'Menús digitales interactivos',
        material: 'niebla',
        fondo: { src: '/assets/movil/precios/fondos/landing.webp', pos: '68% 50%' },
        foto: { src: '/assets/movil/negocios/restaurante.webp', mini: '/assets/movil/negocios/restaurante-mini.webp', w: 800, h: 1000, pos: '50% 62%' },
        escena: 'catalogo',
        // [CONFIRMAR copy con Harley] (paraTi, mejorOtro, incluye.explica, ejes)
        paraTi: [
            'Tienes un restaurante, una cafetería o un local de comida.',
            'Reimprimes la carta cada vez que cambia un precio.',
            'Quieres un QR para tus mesas, tu vitrina o tus empaques.',
        ],
        mejorOtro: [
            { texto: '¿Te escriben fuera de horario y nadie contesta?', a: 'chatbots' },
            { texto: '¿Quieres que tus clientes vuelvan por un premio?', a: 'tarjetas-de-fidelizacion' },
        ],
        incluye: [
            { icono: 'plato', explica: 'Tu cliente ve todo sin preguntarte por chat.' },
            { icono: 'qr', explica: 'Lo escanean con la cámara y ven tu carta.' },
            { icono: 'whatsapp', explica: 'El pedido te llega ya escrito. Tú solo confirmas.' },
            { icono: 'lapiz', explica: 'Cambias tus precios cuando quieras, sin esperar a nadie.' },
        ],
        dentro: {
            titular: 'Del QR a tu WhatsApp.',
            destacar: 'WhatsApp.',
        },
        ejes: ['Menos platos', 'Más platos'],
        proyecto: 'polleria-la-lena',
        proyectoLinea: 'Tiene la carta con pedido por WhatsApp, una página por local y la historia de la pollería.', // literal del resumen
        extras: ['E-commerce', 'Identidad visual', 'Hosting y dominio', 'Contenido y actualizaciones', 'Mantenimiento mensual'],
        // «E-commerce» se leeria como algo que ya trae: se dice lo que suma de
        // verdad (cobrar en la web, no por WhatsApp) [CONFIRMAR copy con Harley]
        etiquetas: { 'E-commerce': 'Carrito y pago en línea' },
        pedido: 'menú',
    },
    {
        slug: 'paginas-web',
        plan: PLANES[2],
        i: 2,
        corto: 'Web',
        titulo: 'Páginas web',
        material: 'grafito',
        fondo: { src: '/assets/movil/precios/fondos/web.webp', pos: '35% 50%' },
        foto: { src: '/assets/movil/negocios/inmobiliaria.webp', mini: '/assets/movil/negocios/inmobiliaria-mini.webp', w: 800, h: 1000, pos: '50% 30%' },
        escena: 'navegador',
        // [CONFIRMAR copy con Harley] (paraTi, mejorOtro, incluye.explica, dentro, ejes, proyectoLinea, extras)
        paraTi: [
            'Quieres que te encuentren en Google.',
            'Tus clientes te revisan antes de decidir si confían en ti.',
            'Necesitas varias páginas: quiénes son, qué hacen y cómo contactarlos.',
        ],
        mejorOtro: [
            { texto: '¿Solo quieres tu carta con QR y pedidos por WhatsApp?', a: 'menus-digitales' },
            { texto: '¿Necesitas reservas, pedidos o un panel interno?', a: 'software-a-medida' },
        ],
        incluye: [
            { figura: { valor: '5–7', unidad: 'páginas' }, explica: 'Cada tema de tu negocio en su propia página.' },
            { icono: 'blog', explica: 'Publicas novedades tú mismo, sin tocar código.' },
            { icono: 'arroba', explica: 'Escribes desde hola@tunegocio.pe, no desde una cuenta gratuita.' },
            { icono: 'lupa', explica: 'Sabes cuánta gente te visita y cómo te encuentra.' },
        ],
        dentro: {
            titular: 'Tu web, página por página.',
            destacar: 'página.',
        },
        ejes: ['Menos páginas', 'Más páginas'],
        proyecto: 'peru-travel',
        proyectoLinea: 'Una guía de destinos del Perú, con noticias, blog, contacto y un buscador.', // del resumen
        extras: ['Identidad visual', 'Copy y jerarquía', 'Migraciones', 'Hosting y dominio', 'Mantenimiento mensual'],
        pedido: 'web',
    },
    {
        slug: 'motion-graphics',
        plan: PLANES[3],
        i: 3,
        corto: 'Motion',
        titulo: 'Motion graphics',
        material: 'carbon',
        // estela de luz de noche (CC0, WordPress Photo Directory, foto 78868)
        fondo: { src: '/assets/movil/precios/fondos/motion.webp', pos: '40% 50%' },
        // camara sobre la mesa (CC0, WordPress Photo Directory, foto 144404)
        foto: { src: '/assets/movil/precios/motion.webp', mini: '/assets/movil/precios/motion-mini.webp', w: 800, h: 1000, pos: '50% 60%' },
        escena: 'video',
        // [CONFIRMAR copy con Harley] (todo el plan es nuevo)
        paraTi: [
            'Publicas en redes y tus videos pasan desapercibidos.',
            'Vas a lanzar un producto, una promo o una campaña.',
            'Quieres explicar lo que haces en pocos segundos.',
        ],
        mejorOtro: [
            { texto: '¿Necesitas una web a donde llevar a la gente?', a: 'paginas-web' },
            { texto: '¿Quieres responder al instante a quien te escribe?', a: 'chatbots' },
        ],
        incluye: [
            { icono: 'pluma', explica: 'Apruebas la historia antes de que empecemos a animar.' },
            { icono: 'paleta', explica: 'Se ve tuyo desde el primer segundo.' },
            { figura: { valor: '3', unidad: 'formatos' }, explica: 'Vertical, cuadrado y horizontal, listos para subir.' },
            { icono: 'nota', explica: 'Con sonido que acompaña y una voz que lo cuenta.' },
        ],
        dentro: {
            titular: 'Del guion al video final.',
            destacar: 'final.',
        },
        ejes: null,
        extras: ['Identidad visual', 'Copy y jerarquía', 'Contenido y actualizaciones'],
        etiquetas: { 'Copy y jerarquía': 'Guion y textos', 'Contenido y actualizaciones': 'Videos cada mes' },
        pedido: 'video',
    },
    {
        slug: 'tarjetas-de-fidelizacion',
        plan: PLANES[4],
        i: 4,
        corto: 'Tarjetas',
        titulo: 'Tarjetas de fidelización digital',
        material: 'hueso',
        // arquitectura en blanco y negro (CC0, WordPress Photo Directory, foto 1399)
        fondo: { src: '/assets/movil/precios/fondos/fidelizacion.webp', pos: '50% 50%' },
        // una cafeteria (CC0, WordPress Photo Directory, foto 210782)
        foto: { src: '/assets/movil/precios/fidelizacion.webp', mini: '/assets/movil/precios/fidelizacion-mini.webp', w: 800, h: 1000, pos: '50% 50%' },
        escena: 'sellos',
        // [CONFIRMAR copy con Harley] (todo el plan es nuevo)
        paraTi: [
            'Tus clientes compran una vez y no vuelven.',
            'Usas tarjetas de cartón que se pierden o se olvidan.',
            'Quieres avisarles de tus promos sin llenarlos de mensajes.',
        ],
        mejorOtro: [
            { texto: '¿Quieres que vean tu carta y te pidan por WhatsApp?', a: 'menus-digitales' },
            { texto: '¿Necesitas llevar clientes, pedidos o stock en un sistema?', a: 'software-a-medida' },
        ],
        incluye: [
            { icono: 'tarjeta', explica: 'No se pierde ni se olvida: va donde va su celular.' },
            { icono: 'qr', explica: 'La guardan en un toque, sin descargar ninguna app.' },
            { icono: 'sello', explica: 'Un toque en tu celular y el sello aparece en el suyo.' },
            { icono: 'campana', explica: 'Les recuerdas que su premio los espera.' },
        ],
        dentro: {
            titular: 'Cada compra suma un sello.',
            destacar: 'sello.',
        },
        ejes: null,
        extras: ['Identidad visual', 'Integraciones', 'Analítica y medición', 'Capacitación', 'Mantenimiento mensual'],
        pedido: 'tarjeta',
    },
    {
        slug: 'software-a-medida',
        plan: PLANES[5],
        i: 5,
        corto: 'Software',
        titulo: 'Software a medida',
        material: 'carbon',
        fondo: { src: '/assets/movil/precios/fondos/software.webp', pos: '50% 45%' },
        foto: { src: '/assets/movil/negocios/distribuidora.webp', mini: '/assets/movil/negocios/distribuidora-mini.webp', w: 800, h: 1000, pos: '50% 55%' },
        escena: 'panel',
        // [CONFIRMAR copy con Harley] (paraTi, mejorOtro, incluye.explica, dentro, proyectoLinea, extras)
        paraTi: [
            'Ninguna plantilla se adapta a cómo trabajas.',
            'Llevas pedidos, reservas o stock en un cuaderno o de memoria.',
            'Quieres conectar las herramientas que ya usas.',
        ],
        mejorOtro: [
            { texto: '¿Solo quieres responder y agendar por WhatsApp?', a: 'chatbots' },
            { texto: '¿Solo necesitas que te encuentren en Google?', a: 'paginas-web' },
        ],
        incluye: [
            { icono: 'documento', explica: 'Antes de programar, dejamos por escrito qué se construye.' },
            { icono: 'capas', explica: 'Pruebas cada avance y das tu visto bueno antes de seguir.' },
            { icono: 'enchufe', explica: 'Lo nuevo se conecta con lo que ya te funciona.' },
            { icono: 'salvavidas', explica: 'Seguimos contigo mientras tu equipo lo empieza a usar.' },
        ],
        dentro: {
            titular: 'Se arma alrededor de tu proceso.',
            destacar: 'proceso.',
            modulos: {
                cabecera: 'Lo que podría tener',
                partes: [
                    { t: 'Paneles', d: 'Los números de tu negocio en una sola pantalla.' },
                    { t: 'Reservas', d: 'Citas, mesas o cupos, sin cruces.' },
                    { t: 'Pedidos', d: 'Del pedido a la entrega, sin cuaderno.' },
                    { t: 'Clientes', d: 'Tu cartera en orden, con su historial.' },
                    { t: 'Integraciones', d: 'Que tus herramientas se hablen entre sí.' },
                ],
                // [CONFIRMAR] que las apps se cotizan por esta via
                nota: 'Lo definimos juntos en el diagnóstico inicial. ¿Una app? También se cotiza a medida.',
            },
        },
        ejes: null,
        proyecto: 'fluxa',
        proyectoLinea: 'Un centro de operaciones financieras con IA para pymes. Hoy es un prototipo navegable.', // del resumen
        extras: ['Aplicaciones web', 'Automatizaciones', 'Migraciones', 'Capacitación', 'Mantenimiento mensual'],
        pedido: 'proyecto',
    },
];

/* ---------------------------------------------------------------- helpers */
const SERVICIOS_PLANOS = GRUPOS.flatMap((g) => g.servicios);
export const tipoDe = (nombre: string): TipoServicio | undefined => SERVICIOS_PLANOS.find((s) => s.nombre === nombre)?.tipo;
export const detalle = (slug: string) => DETALLES.find((d) => d.slug === slug);
export const otros = (d: Detalle) => DETALLES.filter((x) => x !== d);
export const nombreExtra = (d: Detalle, n: string) => d.etiquetas?.[n] ?? n;
export const miles = (n: number) => n.toLocaleString('en-US'); // 1200 → "1,200", como el dato
export const soles = (n: number) => `S/ ${miles(n)}`;

export function rango(plan: Plan) {
    const m = /S\/\s*([\d,]+)\s*–\s*([\d,]+)/.exec(plan.precio);
    return m ? { desde: Number(m[1].replace(/,/g, '')), hasta: Number(m[2].replace(/,/g, '')) } : null;
}
export function plazo(plan: Plan) {
    const m = /^(Desde\s+)?(\d+(?:\s*–\s*\d+)?)\s+(\S.*)$/.exec(plan.entrega);
    return m ? { antes: m[1]?.trim(), cifra: m[2], unidad: m[3] } : null; // "A coordinar" → null
}
/* El precio en la moneda de quien visita (moneda/moneda.ts). Sin `e`, en
   soles: es lo que pinta el servidor y lo que leen los metadatos. */
export const precioLeido = (plan: Plan, e: Estado = PEN) => {
    const r = rango(plan);
    return r ? rangoLeido(e, r.desde, r.hasta) : 'Precio a medida';
};
/** «S/ 900 – 1,200», «$ 420.000 – 560.000» o «Se cotiza» */
export const precioTexto = (plan: Plan, e: Estado = PEN) => {
    const r = rango(plan);
    return r ? `${e.m.simbolo} ${cifra(e, r.desde)} – ${cifra(e, r.hasta)}` : plan.precio;
};
export function entregaLeida(plan: Plan) {
    const e = plan.entrega.replace(' – ', ' a ');
    return /^\d/.test(e) ? `Entrega en ${e}` : `Entrega ${e.charAt(0).toLowerCase()}${e.slice(1)}`;
}
const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/* ---------------------------------------------------------------- mensajes */
export function mensajePlan(d: Detalle, extras: string[] = [], e: Estado = PEN) {
    const r = rango(d.plan);
    const precio = d.plan.aMedida || !r ? '' : ` (${rangoMensaje(e, r.desde, r.hasta)})`;
    const lineas = [`${SALUDO} Vi el plan ${d.titulo}${precio} y quiero ${minuscula(d.plan.cta)}.`];
    if (extras.length) lineas.push('También me interesa:', ...extras.map((e) => `· ${nombreExtra(d, e)}`));
    lineas.push(d.plan.aMedida ? 'Hoy trabajamos así: ' : 'Mi negocio es: ');
    return lineas.join('\n');
}
export const wspPlan = (d: Detalle, extras: string[] = [], e: Estado = PEN) => whatsapp(mensajePlan(d, extras, e));
export const MSJ_AYUDA = `${SALUDO} Vi sus precios y no sé qué plan me conviene. Mi negocio es: `;
export const WSP_AYUDA = whatsapp(MSJ_AYUDA);

/* ---------------------------------------------------------------- lista */
// [CONFIRMAR copy con Harley] etiquetas de los chips
export const NECESIDADES: { id: SlugPlan | 'todos' | 'ayuda'; label: string }[] = [
    { id: 'todos', label: 'Ver todos' },
    { id: 'chatbots', label: 'Pierdo ventas de noche' },
    { id: 'menus-digitales', label: 'Tengo carta o menú' },
    { id: 'paginas-web', label: 'Quiero aparecer en Google' },
    { id: 'motion-graphics', label: 'Quiero videos para redes' },
    { id: 'tarjetas-de-fidelizacion', label: 'Quiero que vuelvan' },
    { id: 'software-a-medida', label: 'Necesito un sistema' },
    { id: 'ayuda', label: 'No sé cuál' },
];

// las bajadas 2 y 3 dicen algo que el titulo no dice (antes repetian su
// propio titulo) [CONFIRMAR copy con Harley]
export const PASOS: { t: string; d: string; etapas?: boolean }[] = [
    { t: 'Nos escribes.', d: FRASES.tuIdea },
    { t: 'Primera reunión.', d: 'Ahí fijamos la fecha de entrega.' },
    { t: 'Precio cerrado, por escrito.', d: 'Lo tienes antes de empezar, con todo lo que vamos a hacer.' },
    { t: 'Cinco etapas, con tu visto bueno.', d: FRASES.nadaSinVerlo, etapas: true },
];

// [CONFIRMAR] que las dos aplican a los seis planes
export const EN_TODOS = [GARANTIAS[2], GARANTIAS[3]]; // 30 dias de soporte · Todo tuyo

/* ------------------------------------------- guardas (solo en desarrollo) */
if (process.env.NODE_ENV !== 'production') {
    DETALLES.forEach((d, i) => {
        if (PLANES_MOVIL[i] !== d.slug || PLANES[i] !== d.plan) throw new Error(`planes.ts: orden roto en ${d.slug}`);
        if (d.incluye.length !== d.plan.incluye.length) throw new Error(`planes.ts: incluye desparejo en ${d.slug}`);
        d.extras.forEach((e) => {
            if (!tipoDe(e)) throw new Error(`planes.ts: "${e}" no esta en GRUPOS`);
        });
    });
    const minimo = Math.min(...PLANES.map((p) => rango(p)?.desde ?? Infinity));
    if (minimo !== PRECIO_ENTRADA) throw new Error(`planes.ts: el plan mas barato arranca en ${minimo}, pero PRECIO_ENTRADA dice ${PRECIO_ENTRADA} (datos.ts)`);
}
