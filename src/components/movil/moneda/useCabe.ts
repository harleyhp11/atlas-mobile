'use client';

import { useLayoutEffect, type RefObject } from 'react';

/* Una cifra en otra moneda («$ 420.000 – 560.000») es mucho mas larga que
   en soles («S/ 900 – 1,200») y no entra donde entraba: si el elemento es
   mas ancho que la caja de su padre, se achica con zoom (escala tambien
   los tamaños en px de adentro, como el simbolo y la cola) hasta entrar.
   La caja es la del primer ancestro de bloque: un padre inline-block mide
   lo mismo que su contenido y nunca obligaria a achicar. Se recalcula si
   esa caja cambia de tamaño y cuando cargan las fuentes.
   Con `activo` en false (soles) no toca nada. */
export function useCabe(ref: RefObject<HTMLElement | null>, activo: boolean, clave?: unknown) {
    useLayoutEffect(() => {
        const el = ref.current;
        let padre = el?.parentElement ?? null;
        while (padre && getComputedStyle(padre).display.startsWith('inline')) padre = padre.parentElement;
        if (!el || !padre) return;
        const caja0 = padre;
        if (!activo) {
            el.style.zoom = '';
            return;
        }
        const ajustar = () => {
            el.style.zoom = '';
            const cs = getComputedStyle(caja0);
            const caja = caja0.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            const ancho = el.offsetWidth;
            el.style.zoom = ancho > caja && caja > 0 ? String(Math.max(0.4, caja / ancho)) : '';
        };
        ajustar();
        const ro = new ResizeObserver(ajustar);
        ro.observe(caja0);
        document.fonts?.ready.then(ajustar);
        return () => ro.disconnect();
    }, [ref, activo, clave]);
}
