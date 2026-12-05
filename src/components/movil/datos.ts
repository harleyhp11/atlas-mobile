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

export const CHIPS_CONFIANZA = ['Precio cerrado por escrito', 'Respuesta en menos de 24 h', 'Desde S/ 400'];

export const CINTA_SERVICIOS = [
    'Diseño web',
    'Landing pages',
    'E-commerce',
    'Apps móviles',
    'Software a medida',
    'IA & automatizaciones',
    'Mantenimiento',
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
    precio: string;
    escena: EscenaServicio;
};

export const SERVICIOS: Servicio[] = [
    {
        slug: 'webs',
        nombre: 'Webs y landing pages',
        corto: 'Webs',
        texto: 'Páginas rápidas, con animaciones fluidas y una estructura pensada para que cada visita termine en contacto.',
        chips: ['Landing pages', 'Webs corporativas', 'SEO', 'Animaciones'],
        precio: 'Desde S/ 600',
        escena: 'navegador',
    },
    {
        slug: 'ecommerce',
        nombre: 'E-commerce y menús digitales',
        corto: 'E-commerce',
        texto: 'Deja de mandar fotos sueltas y listas de precios por chat. Tus clientes ven todo en un enlace y te escriben con el pedido ya armado.',
        chips: ['Catálogo', 'Pedido por WhatsApp', 'Código QR', 'Pasarela de pago'],
        precio: 'Desde S/ 400',
        escena: 'catalogo',
    },
    {
        slug: 'apps',
        nombre: 'Apps web y móviles',
        corto: 'Apps',
        texto: 'Experiencias intuitivas para iOS y Android, desde el prototipo interactivo hasta la versión lista para publicar.',
        chips: ['iOS & Android', 'Prototipo en Figma', 'Apps web'],
        precio: 'Se cotiza',
        escena: 'apps',
    },
    {
        slug: 'software',
        nombre: 'Software a medida',
        corto: 'Software',
        texto: 'Plataformas que ordenan tu operación: paneles, reservas, pedidos o gestión interna, construidos según cómo trabaja tu equipo.',
        chips: ['Dashboards', 'Reservas', 'CRM', 'Integraciones'],
        precio: 'Desde 4 semanas',
        escena: 'panel',
    },
    {
        slug: 'ia',
        nombre: 'IA y automatizaciones',
        corto: 'IA',
        // [CONFIRMAR copy con Harley]
        texto: 'Agentes y flujos que hacen el trabajo repetitivo por ti: responden consultas, procesan información y conectan tus herramientas sin intervención manual.',
        chips: ['Chatbots y agentes', 'Automatización de procesos', 'Integraciones', 'Reportes automáticos'],
        precio: 'Se cotiza',
        escena: 'flujo',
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
