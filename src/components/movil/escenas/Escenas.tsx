'use client';

import type { CSSProperties } from 'react';
import type { EscenaServicio } from '../datos';
import { Check, Estrella, WhatsApp } from '../iconos';
import { UiPanelMovil, UiWebMovil } from './Reales';
import '@/components/sections/faq/AtlasFAQ.css';
import './escenas-base.css';
import './escenas.css';

/* Mini-interfaces de los servicios: cada una es una pelicula corta en bucle,
   hecha en codigo. Web y Panel salen de las escenas del FAQ del escritorio
   (rAF propio, se paran con `run`) pero con contenido real (Reales.tsx);
   Catalogo, Apps y Flujo son solo CSS y se pausan con .is-off. Las cifras
   de dentro son de MAQUETA: un restaurante inventado, una app inventada.
   Las fotos son CC0 (public/assets/movil/escenas). */

const F = '/assets/movil/escenas';

type Props = { tipo: EscenaServicio; run: boolean; tema?: 'claro' | 'oscuro' };

/* Las escenas del FAQ leen sus colores de las variables de .afq / .afq-p. */
function DelFaq({ children, tema }: { children: React.ReactNode; tema: 'claro' | 'oscuro' }) {
    return (
        <div className="afq m-afq">
            <div className={`afq-p m-afq-p ${tema === 'oscuro' ? 't-graphite is-dk' : 't-cloud'}`}>
                <div className="afq-stage m-afq-stage">{children}</div>
            </div>
        </div>
    );
}

export function Escena({ tipo, run, tema = 'oscuro' }: Props) {
    switch (tipo) {
        case 'navegador':
            return (
                <DelFaq tema={tema}>
                    <UiWebMovil run={run} />
                </DelFaq>
            );
        case 'panel':
            return (
                <DelFaq tema={tema}>
                    <UiPanelMovil run={run} />
                </DelFaq>
            );
        case 'catalogo':
            return <UiCatalogo run={run} tema={tema} />;
        case 'apps':
            return <UiApps run={run} tema={tema} />;
        case 'flujo':
            return <UiFlujo run={run} tema={tema} />;
        case 'video':
            return <UiVideo run={run} tema={tema} />;
        case 'sellos':
            return <UiSellos run={run} tema={tema} />;
    }
}

type Ui = { run: boolean; tema: 'claro' | 'oscuro' };

/* ============================================================ CATALOGO
   Carta digital en el telefono: se agregan dos platos, sube la barra del
   pedido, se toca "Pedir por WhatsApp" y al lado llega el mensaje con el
   pedido ya armado. Abajo, el QR de la mesa. */

const PLATOS = [
    { n: 'Ceviche clásico', p: 'S/ 32', f: 'ceviche' },
    { n: 'Lomo a la parrilla', p: 'S/ 38', f: 'lomo' },
    { n: 'Sangría de la casa', p: 'S/ 16', f: 'sangria' },
];

function UiCatalogo({ run, tema }: Ui) {
    return (
        <div className={`mx-ui mx-cat${run ? '' : ' is-off'}`} data-tema={tema}>
            <div className="mx-tel mx-cat-tel">
                <div className="mx-tel-isla" />
                <div className="mx-cat-top">
                    <span>Carta</span>
                    <em>Mesa 4</em>
                </div>
                <ul className="mx-cat-lista">
                    {PLATOS.map((p, i) => (
                        <li key={p.n} className={`mx-cat-item mx-cat-item--${i}`}>
                            <i className="mx-cat-foto" style={{ backgroundImage: `url(${F}/${p.f}.webp)` }} />
                            <span>
                                <b>{p.n}</b>
                                <small>{p.p}</small>
                            </span>
                            <span className="mx-cat-mas">
                                <span>+</span>
                                <span>1</span>
                            </span>
                        </li>
                    ))}
                </ul>
                <div className="mx-cat-barra">
                    <span>2 · S/ 70</span>
                    <b>
                        <WhatsApp />
                        Pedir
                    </b>
                </div>
                <i className="mx-dedo" />
            </div>

            <div className="mx-cat-msg">
                <span className="mx-cat-msg-de">
                    <WhatsApp /> Pedido nuevo
                </span>
                <p>
                    Hola 👋 Quiero pedir:
                    <br />1 Ceviche clásico
                    <br />1 Lomo a la parrilla
                </p>
                <span className="mx-cat-msg-pie">
                    Total S/ 70
                    <i>
                        <Check />
                        <Check />
                    </i>
                </span>
            </div>

            <div className="mx-cat-qr">
                <span className="mx-qr" aria-hidden="true">
                    {Array.from({ length: 25 }, (_, k) => (
                        <i key={k} style={{ opacity: [0, 2, 4, 6, 7, 9, 12, 13, 15, 17, 18, 20, 22, 24, 10, 3].includes(k) ? 1 : 0.18 }} />
                    ))}
                </span>
                <span>
                    QR
                    <br />
                    Mesa 4
                </span>
            </div>
        </div>
    );
}

/* ================================================================ APPS
   Triptico de telefonos: bienvenida, inicio con el pedido en camino y el
   detalle de un producto. Las pantallas viven solas: la pestaña activa se
   mueve, el anillo se llena, llega una notificacion. */

function UiApps({ run, tema }: Ui) {
    return (
        <div className={`mx-ui mx-apps${run ? '' : ' is-off'}`} data-tema={tema}>
            <div className="mx-tel mx-apps-tel mx-apps-tel--izq">
                <div className="mx-tel-isla" />
                <div className="mx-apps-bien">
                    <i className="mx-apps-orbe" />
                    <b>Bienvenida</b>
                    <small>Tu cuenta en un minuto</small>
                    <span className="mx-apps-pager">
                        <i />
                        <i />
                        <i />
                    </span>
                    <em>Empezar</em>
                </div>
            </div>

            <div className="mx-tel mx-apps-tel mx-apps-tel--der">
                <div className="mx-tel-isla" />
                <div className="mx-apps-det">
                    <i className="mx-apps-img" style={{ backgroundImage: `url(${F}/frappe.webp)` }} />
                    <b>Frappé de café</b>
                    <small className="mx-apps-precio">S/ 14</small>
                    <span className="mx-apps-estrellas">
                        <Estrella />
                        <Estrella />
                        <Estrella />
                        <Estrella />
                        <Estrella />
                    </span>
                    <em className="mx-apps-agregar">
                        <span>Agregar</span>
                        <span>
                            <Check /> Listo
                        </span>
                    </em>
                </div>
            </div>

            <div className="mx-tel mx-apps-tel mx-apps-tel--centro">
                <div className="mx-tel-isla" />
                <div className="mx-apps-noti">
                    <i />
                    <span>
                        <b>Tu pedido llegó</b>
                        <small>Hace un momento</small>
                    </span>
                </div>
                <div className="mx-apps-inicio">
                    <small>Hola, Ana</small>
                    <b>Tu pedido</b>
                    <div className="mx-apps-anillo">
                        <svg viewBox="0 0 40 40">
                            <circle cx="20" cy="20" r="16" />
                            <circle cx="20" cy="20" r="16" pathLength={1} />
                        </svg>
                        <span>
                            <b>12 min</b>
                            <small>en camino</small>
                        </span>
                    </div>
                    <span className="mx-apps-fila">
                        <i style={{ backgroundImage: `url(${F}/frappe.webp)` }} />
                        <span>
                            Frappé de café ×2
                            <small>S/ 28</small>
                        </span>
                    </span>
                    <span className="mx-apps-fila">
                        <i className="mx-apps-pin" />
                        <span>
                            Av. Larco 345
                            <small>Miraflores</small>
                        </span>
                    </span>
                </div>
                <div className="mx-apps-tabs">
                    <i />
                    <i />
                    <i />
                    <i />
                    <span className="mx-apps-tab-luz" />
                </div>
            </div>

            <span className="mx-apps-chip mx-apps-chip--a">iOS</span>
            <span className="mx-apps-chip mx-apps-chip--b">Android</span>
        </div>
    );
}

/* =============================================================== FLUJO
   Agente de IA: entra un mensaje por WhatsApp, el agente consulta la
   agenda, crea la reserva, avisa al equipo y responde solo. Las lineas se
   encienden por tramos y un punto rojo recorre el camino. */

const TRAMOS = [
    'M150 74 V104',
    'M150 158 V170 Q150 178 142 178 H84 Q76 178 76 186 V198',
    'M150 158 V170 Q150 178 158 178 H216 Q224 178 224 186 V198',
];

function UiFlujo({ run, tema }: Ui) {
    return (
        <div className={`mx-ui mx-flujo${run ? '' : ' is-off'}`} data-tema={tema}>
            <svg className="mx-flujo-lineas" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">
                {TRAMOS.map((d, i) => (
                    <path key={`b${i}`} className="mx-flujo-base" d={d} />
                ))}
                {TRAMOS.map((d, i) => (
                    <path key={`l${i}`} className={`mx-flujo-l mx-flujo-l--${i + 1}`} d={d} pathLength={1} />
                ))}
            </svg>

            <div className="mx-flujo-in">
                <span className="mx-flujo-tag">
                    <WhatsApp /> Carla · 19:42
                </span>
                <p>¿Tienen mesa para 4 hoy a las 8?</p>
            </div>

            <div className="mx-flujo-agente">
                <span className="mx-flujo-chispa">
                    <Estrella />
                </span>
                <span className="mx-flujo-estado">
                    <b>Agente IA</b>
                    <span className="mx-flujo-rotulos">
                        <small>Leyendo la agenda…</small>
                        <small>Mesa libre a las 8 ✓</small>
                    </span>
                </span>
            </div>

            <div className="mx-flujo-salidas">
                <span className="mx-flujo-nodo mx-flujo-nodo--a">
                    <Check /> Reserva creada
                </span>
                <span className="mx-flujo-nodo mx-flujo-nodo--b">
                    <Check /> Equipo avisado
                </span>
            </div>

            <div className="mx-flujo-resp">
                <span>¡Listo! Mesa para 4 a las 8 pm. Te esperamos.</span>
                <small className="mx-flujo-hora">
                    19:42
                    <Check />
                    <Check />
                </small>
            </div>
        </div>
    );
}

/* =============================================================== VIDEO
   Motion graphics: a la izquierda, el video vertical que se reproduce (una
   promo de ejemplo: «Nueva / colección / −30 %» entrando con ritmo, un
   subtitulo y la barra de avance); a la derecha, su linea de tiempo con el
   cabezal que la recorre y los tres formatos. Al final, «Exportado». */

const PISTAS = [
    { n: 'Texto', clips: [[4, 30], [36, 30], [72, 24]] },
    { n: 'Video', clips: [[0, 52], [54, 46]] },
    { n: 'Audio', clips: [[0, 100]] },
];

function UiVideo({ run, tema }: Ui) {
    return (
        <div className={`mx-ui mx-vid${run ? '' : ' is-off'}`} data-tema={tema}>
            <div className="mx-vid-tel">
                <span className="mx-vid-fondo" />
                <span className="mx-vid-red">Reels</span>
                <span className="mx-vid-palabras">
                    <b className="mx-vid-p mx-vid-p--1">Nueva</b>
                    <b className="mx-vid-p mx-vid-p--2">colección</b>
                    <b className="mx-vid-p mx-vid-p--3">−30 %</b>
                </span>
                <span className="mx-vid-sub">Solo este fin de semana</span>
                <span className="mx-vid-barra">
                    <i />
                </span>
            </div>

            <div className="mx-vid-lado">
                <span className="mx-vid-etq">Línea de tiempo</span>
                <div className="mx-vid-linea">
                    {PISTAS.map((p) => (
                        <span key={p.n} className="mx-vid-pista">
                            <small>{p.n}</small>
                            <span className="mx-vid-clips">
                                {p.clips.map(([x, w], k) => (
                                    <i key={k} style={{ left: `${x}%`, width: `${w}%` } as CSSProperties}>
                                        {p.n === 'Audio' && <span className="mx-vid-onda" />}
                                    </i>
                                ))}
                            </span>
                        </span>
                    ))}
                    <span className="mx-vid-cabezal" />
                </div>
                <span className="mx-vid-etq">Formatos</span>
                <span className="mx-vid-formatos">
                    <i className="mx-vid-f mx-vid-f--v">9:16</i>
                    <i className="mx-vid-f mx-vid-f--c">1:1</i>
                    <i className="mx-vid-f mx-vid-f--h">16:9</i>
                </span>
                <span className="mx-vid-listo">
                    <Check /> Exportado en 4K
                </span>
            </div>
        </div>
    );
}

/* ============================================================== SELLOS
   Tarjetas de fidelizacion: la tarjeta de sellos de una cafeteria de
   ejemplo en la billetera del celular. Se suman sellos (6 → 9), llega el
   aviso «Te falta 1», cae el ultimo y la tarjeta se vuelve el premio. Al
   costado, como funciona en tres pasos. */

const SELLOS = 10;
const YA = 5; // los que la tarjeta ya traia

function UiSellos({ run, tema }: Ui) {
    return (
        <div className={`mx-ui mx-sel${run ? '' : ' is-off'}`} data-tema={tema}>
            <div className="mx-tel mx-sel-tel">
                <div className="mx-tel-isla" />
                <div className="mx-sel-pant">
                    <span className="mx-sel-titulo">Billetera</span>
                    <div className="mx-sel-pase">
                        <span className="mx-sel-marca">
                            <i />
                            <b>Café Aurora</b>
                        </span>
                        <small>Tarjeta de sellos</small>
                        <span className="mx-sel-grilla">
                            {Array.from({ length: SELLOS }, (_, k) => (
                                <i key={k} className={k < YA ? 'is-ya' : undefined}>
                                    {k >= YA && <b className={`mx-sel-s mx-sel-s--${k - YA}`} />}
                                </i>
                            ))}
                        </span>
                        <span className="mx-sel-premio">
                            <b>¡Café gratis!</b>
                            <small>Muéstralo en caja</small>
                        </span>
                    </div>
                    <span className="mx-sel-qr" aria-hidden="true">
                        {Array.from({ length: 36 }, (_, k) => (
                            <i key={k} style={{ opacity: (k * 7 + (k >> 2)) % 3 === 0 ? 0.15 : 1 }} />
                        ))}
                    </span>
                </div>
                <div className="mx-sel-aviso mx-sel-aviso--1">
                    <i />
                    <span>
                        <b>Café Aurora</b>
                        <small>Te falta 1 sello para tu café gratis</small>
                    </span>
                </div>
                <div className="mx-sel-aviso mx-sel-aviso--2">
                    <i />
                    <span>
                        <b>¡Ganaste un café! ☕</b>
                        <small>Tu premio ya está en tu tarjeta</small>
                    </span>
                </div>
            </div>

            <ol className="mx-sel-pasos">
                <li className="mx-sel-paso mx-sel-paso--1">
                    <b>1</b>
                    <span>Escanea el QR en caja</span>
                </li>
                <li className="mx-sel-paso mx-sel-paso--2">
                    <b>2</b>
                    <span>La guarda en su billetera</span>
                </li>
                <li className="mx-sel-paso mx-sel-paso--3">
                    <b>3</b>
                    <span>Suma un sello por compra</span>
                </li>
            </ol>
            <span className="mx-sel-mas">+1 sello</span>
        </div>
    );
}
