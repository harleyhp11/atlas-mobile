'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PRECIO_ENTRADA, WHATSAPP } from '../datos';
import { valor } from '../moneda/moneda';
import { useMoneda } from '../moneda/useMoneda';
import { Flecha, SimboloAtlas } from '../iconos';

/* El pie de las paginas de proyectos: una billetera.

   Tres tarjetas premium asoman de un bolsillo de cuero (negro que se
   enciende en rojo, con costura). Son los accesos: escribir por WhatsApp,
   cotizar y ver los servicios. Cuando el pie entra en pantalla las
   tarjetas suben y se abren en abanico, el monto del bolsillo cuenta hasta
   S/ PRECIO_ENTRADA —el precio de entrada real— y los hologramas brillan. Tocar el
   bolsillo las guarda o las vuelve a sacar. Con movimiento reducido salen
   abiertas y quietas.

   `soloNav`: para las paginas que ya cierran con su propio llamado (/nosotros,
   con su isla roja de WhatsApp): deja solo la navegacion y la linea legal.
   Por defecto es false, asi que /projects, sus fichas y /servicios no cambian. */

const TARJETAS = [
    { clase: 'is-azul', etiqueta: 'Servicios', detalle: 'Webs, apps, software e IA', href: '/#servicios' },
    { clase: 'is-plata', etiqueta: 'WhatsApp', detalle: '+51 985 149 671', href: WHATSAPP, externo: true },
    { clase: 'is-grafito', etiqueta: 'Cotizar', detalle: 'Precio por escrito', href: '/contact' },
];

const ENLACES = [
    { label: 'Inicio', href: '/' },
    { label: 'Proyectos', href: '/projects' },
    { label: 'Servicios', href: '/servicios' },
    { label: 'Contacto', href: '/contact' },
];

export function PieCompacto({ soloNav = false }: { soloNav?: boolean } = {}) {
    const escena = useRef<HTMLDivElement>(null);
    const monto = useRef<HTMLSpanElement>(null);
    const [abierta, setAbierta] = useState(false);
    // el monto va en la moneda de quien visita (moneda/moneda.ts)
    const moneda = useMoneda();
    const fin = valor(moneda, PRECIO_ENTRADA);
    const numero = new Intl.NumberFormat(moneda.m.locale, { maximumFractionDigits: 0, useGrouping: 'always' } as Intl.NumberFormatOptions);
    const decimal = new Intl.NumberFormat(moneda.m.locale).formatToParts(1.1).find((p) => p.type === 'decimal')?.value ?? '.';
    const tocada = useRef(false);

    // se abre sola al entrar en pantalla, y se guarda al irse (si nadie la toco)
    useEffect(() => {
        const el = escena.current;
        if (!el) return;
        const io = new IntersectionObserver(
            ([e]) => {
                if (!tocada.current) setAbierta(e.isIntersecting);
            },
            { threshold: 0.55 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    // el monto cuenta hasta el precio de entrada cada vez que se abre
    useEffect(() => {
        const el = monto.current;
        if (!el) return;
        const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!abierta || reducido) {
            el.textContent = numero.format(fin);
            return;
        }
        let raf = 0;
        const t0 = performance.now();
        const paso = (t: number) => {
            const p = Math.min(1, (t - t0) / 1100);
            el.textContent = numero.format(Math.round(fin * (1 - (1 - p) ** 4)));
            if (p < 1) raf = requestAnimationFrame(paso);
        };
        raf = requestAnimationFrame(paso);
        return () => cancelAnimationFrame(raf);
    }, [abierta, fin, moneda]);

    return (
        <footer className="pry-pie" data-tono="oscuro">
            <div className="m-wrap">
                {!soloNav && (
                    <>
                        <p className="pry-pie-ceja m-mono">
                            <i aria-hidden="true" />
                            ¿El siguiente es el tuyo?
                        </p>
                        <h2 className="pry-pie-t">Todo para empezar, en un bolsillo.</h2>

                        <div ref={escena} className="pry-bill" data-abierta={abierta ? '' : undefined}>
                            <div className="pry-bill-caja" aria-hidden="true">
                                <span>Atlas</span>
                            </div>

                            <ul className="pry-bill-tarjetas">
                                {TARJETAS.map((t, i) => (
                                    <li key={t.etiqueta} className={`pry-bill-t ${t.clase}`} style={{ '--i': i } as CSSProperties}>
                                        <a href={t.href} {...(t.externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})} tabIndex={abierta ? 0 : -1}>
                                            {/* el nombre arriba, grande, como el VISA de una tarjeta: es lo
                                                que se ve de las de atras en el abanico */}
                                            <span className="pry-bill-marca">{t.etiqueta}</span>
                                            <span className="pry-bill-chip" aria-hidden="true" />
                                            <span className="pry-bill-dato">
                                                <SimboloAtlas />
                                                <small>{t.detalle}</small>
                                            </span>
                                            <span className="pry-bill-ir" aria-hidden="true">
                                                <Flecha />
                                            </span>
                                            {t.externo && <span className="sr-only"> (abre WhatsApp)</span>}
                                        </a>
                                    </li>
                                ))}
                            </ul>

                            <button
                                type="button"
                                className="pry-bill-bolsillo"
                                aria-pressed={abierta}
                                aria-label={abierta ? 'Guardar las tarjetas' : 'Sacar las tarjetas'}
                                onClick={() => {
                                    tocada.current = true;
                                    setAbierta((a) => !a);
                                }}
                            >
                                <span className="pry-bill-costura" aria-hidden="true" />
                                <span className="pry-bill-label">Tu web, desde</span>
                                <span className="pry-bill-monto">
                                    {/* «$ 280.000,00» no entra al tamaño de «S/ 600.00»: se achica */}
                                    <span data-precio="" style={fin >= 1e6 ? { fontSize: '0.62em' } : fin >= 1e5 ? { fontSize: '0.78em' } : undefined}>
                                        {moneda.m.simbolo}{' '}
                                        {/* key: el contador reescribe el texto; al cambiar de moneda se monta de nuevo */}
                                        <span key={moneda.m.codigo} ref={monto}>
                                            {numero.format(fin)}
                                        </span>
                                        <small>{decimal}00</small>
                                    </span>
                                </span>
                                <span className="pry-bill-pista m-mono">{abierta ? 'Toca una tarjeta · o el bolsillo para guardarlas' : 'Toca el bolsillo para sacarlas'}</span>
                            </button>
                        </div>
                    </>
                )}

                <nav className="pry-pie-nav" aria-label="Pie de página">
                    <ul>
                        {ENLACES.map((e) => (
                            <li key={e.href}>
                                <a href={e.href}>{e.label}</a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <p className="pry-pie-legal">
                    <span>© {new Date().getFullYear()} Atlas · Lima, Perú</span>
                    <a href="#m-contenido">Volver arriba</a>
                </p>
            </div>
        </footer>
    );
}
