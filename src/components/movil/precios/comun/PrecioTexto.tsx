'use client';

import { useMoneda } from '../../moneda/useMoneda';
import { precioLeido, precioTexto, type Plan } from '../planes';

/* El precio de un plan como texto suelto, en la moneda de quien visita
   (moneda/moneda.ts), para los lugares que no usan PrecioPlan: la fila
   chica de «Mejor mira otro plan si…», el dock y lo que oye el lector de
   pantalla en las tarjetas. */

/** «S/ 900 – 1,200» o «$ 420.000 – 560.000» */
export function PrecioCorto({ plan }: { plan: Plan }) {
    const e = useMoneda();
    return <span data-precio="">{precioTexto(plan, e)}</span>;
}

/** «De 420.000 a 560.000 pesos argentinos, unos 260 a 350 dólares» */
export function PrecioLeido({ plan, minuscula }: { plan: Plan; minuscula?: boolean }) {
    const e = useMoneda();
    const t = precioLeido(plan, e);
    return <>{minuscula ? t.toLowerCase() : t}</>;
}
