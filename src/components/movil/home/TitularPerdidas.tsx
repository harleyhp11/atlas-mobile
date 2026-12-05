'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PROBLEMA } from '../datos';

/* El titular de "Lo que pierdes hoy": una frase a la vez, cambiando sola
   (pedido de Harley). La caja roja dice "No" y lo demas sale hacia arriba
   por su mascara y entra la frase siguiente palabra a palabra:
   "te encuentran." → "te compran." → "te alcanza el día." y, de remate, la
   caja pasa a "Atlas" con "lo resuelve." (se queda un poco mas). Luego
   vuelve a empezar.

   El lector de pantalla lee todo de corrido (sr-only); lo que se mueve va
   aria-hidden. Rota solo en pantalla y con la pestaña al frente; con
   movimiento reducido se queda en la primera. */

const ESTADOS = [
    ...PROBLEMA.frases.map((resto) => ({ caja: 'No', resto })),
    PROBLEMA.cierre,
];
const DURA = ESTADOS.map((_, k) => (k === ESTADOS.length - 1 ? 3800 : 2600));
const SALIDA_MS = 360;

export function TitularPerdidas() {
    const h = useRef<HTMLHeadingElement>(null);
    const [mostrada, setMostrada] = useState(0);
    const [fase, setFase] = useState<'in' | 'out'>('in');

    useEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const el = h.current;
        let visible = false;
        const io = el
            ? new IntersectionObserver(([e]) => {
                  visible = e.isIntersecting;
              })
            : null;
        if (el && io) io.observe(el);

        let k = 0;
        let t1 = 0;
        let t2 = 0;
        const siguiente = () => {
            t1 = window.setTimeout(() => {
                if (!visible || document.hidden) return siguiente();
                setFase('out');
                t2 = window.setTimeout(() => {
                    k = (k + 1) % ESTADOS.length;
                    setMostrada(k);
                    setFase('in');
                    siguiente();
                }, SALIDA_MS);
            }, DURA[k]);
        };
        siguiente();
        return () => {
            window.clearTimeout(t1);
            window.clearTimeout(t2);
            io?.disconnect();
        };
    }, []);

    const actual = ESTADOS[mostrada];
    const proxima = ESTADOS[(mostrada + 1) % ESTADOS.length];
    const cajaSale = fase === 'out' && proxima.caja !== actual.caja;

    return (
        <h2 ref={h} id="problema-t" className="m-tit m-h2 h-problema-h2" data-in>
            <span className="sr-only">{ESTADOS.map((e) => `${e.caja} ${e.resto}`).join(' ')}</span>
            <span aria-hidden="true">
                <span key={actual.caja} className="h-prob-caja" data-fase={cajaSale ? 'out' : 'in'}>
                    <span className="h-prob-w" style={{ '--i': 0 } as CSSProperties}>
                        <span>{actual.caja}</span>
                    </span>
                </span>{' '}
                <span key={mostrada} className="h-prob-rot" data-fase={fase}>
                    {actual.resto.split(' ').map((p, i, ps) => (
                        <span key={i}>
                            <span className="h-prob-w" style={{ '--i': i + 1 } as CSSProperties}>
                                <span>{p}</span>
                            </span>
                            {i < ps.length - 1 ? ' ' : null}
                        </span>
                    ))}
                </span>
            </span>
        </h2>
    );
}
