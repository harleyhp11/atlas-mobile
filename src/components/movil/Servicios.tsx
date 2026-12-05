'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { anclar } from './anclar';
import { Boton } from './Boton';
import { SERVICIOS, whatsapp } from './datos';
import { PrecioDesde } from './moneda/Precios';
import './servicios.css';

/* Las escenas (su JS y su CSS, que incluye el del FAQ del escritorio) se
   cargan aparte, despues del primer pintado: no bloquean el render del hero.
   El escenario tiene alto fijo, asi que montarlas no mueve nada. */
const Escena = dynamic(() => import('./escenas/Escenas').then((m) => m.Escena), { ssr: false, loading: () => null });

/* Los seis servicios. Cada uno se abre SOLO al tocarlo —nunca con el
   scroll— y al abrirse monta su mini-interfaz, que arranca de cero cada vez.

   Variantes (la forma la pone el CSS de cada direccion):
     · 'indice'  — filas finas sobre negro, numero + nombre grande;
     · 'mosaico' — baldosas de dos columnas; la abierta ocupa el ancho;
     · 'filas'   — filas de 68 px con colores alternos sobre una isla clara.

   Solo hay uno abierto a la vez: al abrir otro, el anterior se cierra (asi
   lo pidio Harley). Si el que se cierra esta mas arriba, la fila tocada
   subiria de golpe; mientras dura la animacion se compensa el scroll para
   que se quede quieta bajo el dedo. En 'mosaico' el cambio se anima con
   View Transitions donde existen.

   La escena solo corre si su panel esta abierto Y en pantalla. */

type Props = {
    variante: 'indice' | 'mosaico' | 'filas';
    tema?: 'claro' | 'oscuro';
    /* Servicio abierto al cargar. Por defecto ninguno: la escena (y su CSS)
       se descarga al primer toque, y no le cuesta nada a la carga inicial. */
    inicial?: number | null;
};

const dos = (n: number) => String(n).padStart(2, '0');

export function Servicios({ variante, tema = 'oscuro', inicial = null }: Props) {
    const conTransicion = variante === 'mosaico';
    const [abiertos, setAbiertos] = useState<number[]>(inicial === null ? [] : [inicial]);
    const [vueltas, setVueltas] = useState<number[]>(() => SERVICIOS.map(() => 0));
    const [visibles, setVisibles] = useState<number[]>([]);
    const [reducido, setReducido] = useState(false);
    /* Filas que Revelador ya hizo aparecer. Va en el className de React: si
       no, al abrir o cerrar una fila React reescribe sus clases, le borra el
       .is-in, la fila vuelve a su estado de entrada (26 px abajo y
       transparente) y Revelador la hace aparecer de nuevo: un rebote. */
    const [revelados, setRevelados] = useState<number[]>([]);
    const lista = useRef<HTMLUListElement>(null);

    useEffect(() => {
        setReducido(matchMedia('(prefers-reduced-motion: reduce)').matches);
        const ul = lista.current;
        if (!ul) return;
        const io = new IntersectionObserver((es) => {
            setVisibles((prev) => {
                const s = new Set(prev);
                for (const e of es) {
                    const i = Number((e.target as HTMLElement).dataset.i);
                    if (e.isIntersecting) s.add(i);
                    else s.delete(i);
                }
                return [...s];
            });
        });
        ul.querySelectorAll<HTMLElement>('.m-srv-escena').forEach((el) => io.observe(el));
        const filas = Array.from(ul.querySelectorAll<HTMLElement>(':scope > .m-srv-item'));
        const alAparecer = (e: Event) => {
            const i = Number((e.currentTarget as HTMLElement).dataset.i);
            setRevelados((r) => (r.includes(i) ? r : [...r, i]));
        };
        filas.forEach((li) => {
            if (li.classList.contains('is-in')) setRevelados((r) => (r.includes(Number(li.dataset.i)) ? r : [...r, Number(li.dataset.i)]));
            li.addEventListener('m-in', alAparecer);
        });
        return () => {
            io.disconnect();
            filas.forEach((li) => li.removeEventListener('m-in', alAparecer));
        };
    }, []);

    const tocar = (i: number, boton: HTMLElement) => {
        const cambiar = () => {
            setAbiertos((a) => (a.includes(i) ? [] : [i]));
            setVueltas((v) => v.map((n, k) => (k === i ? n + 1 : n)));
        };
        const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
        if (conTransicion && doc.startViewTransition && !reducido) {
            doc.startViewTransition(() => flushSync(cambiar));
        } else {
            anclar(boton);
            cambiar();
        }
    };

    return (
        <ul ref={lista} className={`m-srv m-srv--${variante}`}>
            {SERVICIOS.map((s, i) => {
                const abierto = abiertos.includes(i);
                return (
                    <li
                        key={s.slug}
                        className={`m-srv-item m-srv-item--${i}${abierto ? ' is-open' : ''}${revelados.includes(i) ? ' is-in' : ''}`}
                        data-i={i}
                        style={{ '--i': i, viewTransitionName: conTransicion ? `srv-${s.slug}` : undefined } as CSSProperties}
                        data-rv
                    >
                        <h3 className="m-srv-h">
                            <button
                                type="button"
                                id={`srv-b-${s.slug}`}
                                className="m-srv-btn"
                                aria-expanded={abierto}
                                aria-controls={`srv-p-${s.slug}`}
                                onClick={(e) => tocar(i, e.currentTarget)}
                            >
                                <span className="m-srv-n">{dos(i + 1)}</span>
                                <span className="m-srv-corto" aria-hidden="true">
                                    {s.corto}
                                </span>
                                <span className="m-srv-nombre">{s.nombre}</span>
                                {typeof s.precio === 'number' ? (
                                    <PrecioDesde soles={s.precio} className="m-srv-precio-mini" />
                                ) : (
                                    <span className="m-srv-precio-mini">{s.precio}</span>
                                )}
                                <span className="m-srv-mas" aria-hidden="true">
                                    <i />
                                    <i />
                                </span>
                            </button>
                        </h3>
                        <div
                            id={`srv-p-${s.slug}`}
                            role="region"
                            aria-labelledby={`srv-b-${s.slug}`}
                            className="m-srv-panel"
                            inert={!abierto}
                        >
                            <div className="m-srv-panel-in">
                                <div className="m-srv-escena" data-i={i} aria-hidden="true">
                                    {abierto && (
                                        <Escena
                                            key={vueltas[i]}
                                            tipo={s.escena}
                                            tema={tema}
                                            run={abierto && visibles.includes(i) && !reducido}
                                        />
                                    )}
                                </div>
                                <p className="m-srv-texto">{s.texto}</p>
                                <ul className="m-chips m-srv-chips" aria-label="Incluye">
                                    {s.chips.map((c) => (
                                        <li key={c} className="m-chip">
                                            {c}
                                        </li>
                                    ))}
                                </ul>
                                <div className="m-srv-pie">
                                    {typeof s.precio === 'number' ? (
                                        <PrecioDesde soles={s.precio} dolares className="m-srv-precio" />
                                    ) : (
                                        <span className="m-srv-precio">{s.precio}</span>
                                    )}
                                    <Boton
                                        href={whatsapp(`Hola Atlas 👋 Quiero cotizar: ${s.nombre}.`)}
                                        variante={tema === 'claro' && variante === 'filas' ? 'tinta' : 'rojo'}
                                        chico
                                        externo
                                    >
                                        Cotizar
                                    </Boton>
                                </div>
                            </div>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
