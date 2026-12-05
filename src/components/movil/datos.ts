/* Contenido de la home movil de Atlas.

   Todo sale del sitio actual o de lo que propuso Harley en el brief de la
   version movil. Nada de cifras sin confirmar: ni reseñas, ni "80+", ni
   proyectos entregados. Si algo de aqui cambia en el escritorio (precios,
   plazos, soporte), hay que cambiarlo tambien aqui. */

export const WHATSAPP_NUMERO = '51985149671';

export const whatsapp = (texto = 'Hola Atlas 👋 Quiero hablar sobre un proyecto.') =>
    `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

export const WHATSAPP = whatsapp();

/* Palabra gigante + frase manuscrita del hero. La ultima cierra el ciclo con
   la marca. */
export const ROTATIVAS = [
    { palabra: 'webs', firma: 'que trabajan por ti.' },
    { palabra: 'apps', firma: 'que la gente usa.' },
    { palabra: 'software', firma: 'hecho a tu medida.' },
    { palabra: 'IA', firma: 'que te ahorra horas.' },
    { palabra: 'atlas®', firma: 'construimos lo que viene.' },
] as const;

export const H1_ESTABLE = 'Atlas: webs, apps, software e IA para negocios que quieren crecer';

export const SUBTITULO =
    'Diseñamos y desarrollamos webs, chatbots, sistemas a medida y automatizaciones para negocios que quieren crecer.';

/* El precio de entrada de Atlas en el celular: el «desde» del plan mas
   barato de /servicios (hoy Menús digitales, S/ 600 – 1,500; Chatbots pasó
   a S/ 900). Lo usan el bento de la home, el pie de Proyectos y los chips
   de /servicios; planes.ts avisa en desarrollo si deja de coincidir. */
export const PRECIO_ENTRADA = 600;

export const CHIPS_CONFIANZA = ['Precio cerrado por escrito', 'Respuesta en menos de 24 h', `Desde S/ ${PRECIO_ENTRADA}`];

export const CINTA_SERVICIOS = [
    'Chatbots',
    'Menús digitales',
    'Páginas web',
    'Motion graphics',
    'Tarjetas de fidelización',
    'Software a medida',
    'Automatizaciones',
];

export const CINTA_STACK = [
    'Next.js',
    'React',
    'TypeScript',
    'Node.js',
    'React Native',
    'PostgreSQL',
    'Supabase',
    'LangChain',
    'Figma',
];

export type Promesa = {
    cat: string;
    /* Lo grande. `cuenta` es la parte que anima el contador. */
    antes?: string;
    cuenta: number;
    despues?: string;
    unidad: string;
    texto: string;
};

export const PROMESAS: Promesa[] = [
    { cat: 'Entrega', cuenta: 2, despues: '–4', unidad: 'semanas', texto: 'Entrega de una web completa.' },
    { cat: 'Velocidad', antes: '< ', cuenta: 2, unidad: 's de carga', texto: 'Optimizada para Google y para móvil.' },
    { cat: 'Soporte', cuenta: 30, unidad: 'días', texto: 'De soporte incluido después del lanzamiento.' },
    { cat: 'Propiedad', cuenta: 100, despues: ' %', unidad: 'tuyo', texto: 'El código y el dominio son tuyos.' },
];

/* Lo que pierde un negocio hoy. Sin cifras: escenas que cualquier dueño
   reconoce. El titular nombra las tres tarjetas de abajo (clientes, plata,
   tiempo) para que no suene a "solo hacemos webs": web, chatbot y sistema
   (pedido de Harley, opcion A; el escritorio sigue con "Te buscan, no
   apareces."). Va una frase a la vez, rotando, detras del "No" fijo
   (TitularPerdidas.tsx). [CONFIRMAR copy con Harley] */
export const PROBLEMA = {
    ceja: 'Lo que pierdes hoy',
    frases: ['te encuentran.', 'te compran.', 'te alcanza el día.'],
    // el remate, despues de las tres: la caja roja pasa de "No" a "Atlas"
    cierre: { caja: 'Atlas', resto: 'lo resuelve.' },
    // las tres juntas, para los titulares estaticos (laboratorio)
    titular: 'No te encuentran. No te compran. No te alcanza el día.',
    destacar: 'No',
    frase: 'Clientes que no llegan, ventas que se van fuera de horario y horas perdidas en tareas a mano. Todo eso tiene solución.',
    cta: 'Quiero resolverlo',
    whatsapp: 'Hola Atlas 👋 Quiero ordenar y hacer crecer mi negocio.',
};

export type Perdida = {
    clave: 'clientes' | 'plata' | 'tiempo';
    label: string;
    titulo: string;
    texto: string;
};

export const PERDIDAS: Perdida[] = [
    {
        clave: 'clientes',
        label: 'Clientes',
        titulo: 'Te buscan y aparece tu competencia.',
        texto: 'Alguien busca lo que vendes en Google o en Maps, no te encuentra y le escribe al primero que sí aparece.',
    },
    {
        clave: 'plata',
        label: 'Plata',
        titulo: 'Fuera de tu horario, nadie te compra.',
        texto: 'Si solo vendes por chat, vendes solo cuando contestas. De noche y los domingos, la venta se va a otro lado.',
    },
    {
        clave: 'tiempo',
        label: 'Tiempo',
        titulo: 'Sin sistema, todo se atrasa.',
        texto: 'Pedidos en un cuaderno, stock de memoria, cuentas a mano: cada paso espera a alguien y algo siempre sale tarde o mal.',
    },
];

export type EscenaServicio = 'navegador' | 'catalogo' | 'apps' | 'panel' | 'flujo' | 'video' | 'sellos';

export type Servicio = {
    slug: string;
    nombre: string;
    corto: string;
    texto: string;
    chips: string[];
    /** el «desde» en soles (se muestra en la moneda de quien visita) o un texto: «Se cotiza» */
    precio: number | string;
    escena: EscenaServicio;
};

/* Los seis servicios, los MISMOS de /servicios (precios/planes.ts): mismo
   orden, mismo slug y el precio de entrada de cada plan. Si cambian alla,
   cambian aqui. */
export const SERVICIOS: Servicio[] = [
    {
        slug: 'chatbots',
        nombre: 'Chatbots y automatizaciones',
        corto: 'Chatbots',
        // [CONFIRMAR copy con Harley]
        texto: 'Un asistente que responde tu WhatsApp al instante, de día y de noche: toma pedidos, agenda citas y hace por ti el trabajo repetitivo.',
        chips: ['WhatsApp 24/7', 'Pedidos y citas', 'Integraciones', 'Reportes automáticos'],
        precio: 900,
        escena: 'flujo',
    },
    {
        slug: 'menus-digitales',
        nombre: 'Menús digitales interactivos',
        corto: 'Menús',
        texto: 'Deja de mandar fotos sueltas y listas de precios por chat. Tus clientes abren tu carta con un QR y te escriben con el pedido ya armado.',
        chips: ['Carta con fotos', 'Código QR', 'Pedido por WhatsApp', 'Lo editas tú'],
        precio: 600,
        escena: 'catalogo',
    },
    {
        slug: 'paginas-web',
        nombre: 'Páginas web',
        corto: 'Web',
        texto: 'Páginas rápidas, con animaciones fluidas y una estructura pensada para que cada visita termine en contacto.',
        chips: ['5 a 7 páginas', 'Lista para Google', 'Correo con tu dominio', 'Animaciones'],
        precio: 900,
        escena: 'navegador',
    },
    {
        slug: 'motion-graphics',
        nombre: 'Motion graphics',
        corto: 'Motion',
        // [CONFIRMAR copy con Harley]
        texto: 'Videos animados con tu marca que detienen el scroll: para Reels, TikTok, tus anuncios o la portada de tu web.',
        chips: ['Guion y storyboard', 'Con tu marca', 'Reels y TikTok', 'Música y voz'],
        precio: 'Se cotiza',
        escena: 'video',
    },
    {
        slug: 'tarjetas-de-fidelizacion',
        nombre: 'Tarjetas de fidelización digital',
        corto: 'Tarjetas',
        // [CONFIRMAR copy con Harley]
        texto: 'Tu tarjeta de sellos ya no se pierde: vive en el celular de tu cliente, suma un sello en cada compra y le avisa cuando gana su premio.',
        chips: ['En la billetera del celular', 'Se agrega con un QR', 'Sellas desde tu celular', 'Avisos de premios'],
        precio: 'Se cotiza',
        escena: 'sellos',
    },
    {
        slug: 'software-a-medida',
        nombre: 'Software a medida',
        corto: 'Software',
        texto: 'Plataformas que ordenan tu operación: paneles, reservas, pedidos o gestión interna, construidos según cómo trabaja tu equipo.',
        chips: ['Dashboards', 'Reservas', 'CRM', 'Integraciones'],
        precio: 'Desde 4 semanas',
        escena: 'panel',
    },
];

/* El menu de la cabecera, el MISMO en todas las paginas (pedido de Harley:
   que no cambie al pasar de seccion). "Por qué Atlas" va con "/" delante
   para que funcione desde cualquier pagina; Contacto abre WhatsApp. */
export const MENU_PRINCIPAL = [
    { n: '01', label: 'Nosotros', href: '/nosotros' },
    { n: '02', label: 'Servicios', href: '/servicios' },
    { n: '03', label: 'Proyectos', href: '/projects' },
    { n: '04', label: 'Por qué Atlas', href: '/#ventajas' },
    { n: '05', label: 'Contacto', href: WHATSAPP, externo: true },
];

export const MENU = [
    { n: '01', label: 'Servicios', href: '#servicios' },
    { n: '02', label: 'Trabajos', href: '#trabajos' },
    { n: '03', label: 'Proceso', href: '#proceso' },
    { n: '04', label: 'Precios', href: '#precios' },
    { n: '05', label: 'Preguntas', href: '#preguntas' },
    { n: '06', label: 'Contacto', href: '#contacto' },
];
