'use client';

import { useRef, type CSSProperties } from 'react';
import { cifra, enDolares, esSoles } from '../../moneda/moneda';
import { useCabe } from '../../moneda/useCabe';
import { useMoneda } from '../../moneda/useMoneda';
import { precioLeido, rango, type Plan } from '../planes';
import './comun.css';

/* El precio de un plan, igual en la lista, el comparador y el detalle: un
   solo marcado para que «S/ 600 – 1,500» se lea igual en todas partes.

   El rango NUNCA se escribe a mano: sale de plan.precio con rango(). Lo
   visible va con aria-hidden y el lector de pantalla oye la frase entera
   («De 600 a 1,500 soles»), no "ese barra seiscientos guion…".

   `cuenta` anima el «desde» con el contador de Revelador (data-cuenta), y
   solo si es menor que 1000: el contador escribe el numero sin coma y con
   «1200» romperia el formato «1,200» del dato. El contador corre cuando se
   revela un ancestro con data-rv o data-in (la tarjeta del bento, por
   ejemplo); sin ese ancestro el numero se queda quieto en su valor.

   Tamaños (data-tam) y colas (data-cola) en comun.css:
     · 'chica'   — la cola chica al lado, apagada (por defecto);
     · 'abajo'   — la cola chica en la linea siguiente (tarjetas cuadradas);
     · 'fundido' — la cola al tamaño del «desde», en gris solido (ref 31;
       ya no se desvanece: es una cifra y no puede parecer cortada).

   En otra moneda (moneda/moneda.ts) el rango sale convertido, con
   «≈ US$ …» debajo, y como «$ 420.000 – 560.000» es mucho mas largo que
   «S/ 900 – 1,200», la cifra se achica (zoom) hasta entrar en su caja.
   Tampoco cuenta: el contador escribiria «420000» sin separador. En soles
   todo queda exactamente como antes. */

type Props = {
    plan: Plan;
    tam: 'xl' | 'l' | 'm';
    cola?: 'chica' | 'abajo' | 'fundido';
    cuenta?: boolean;
    className?: string;
};

export function PrecioPlan({ plan, tam, cola = 'chica', cuenta, className = '' }: Props) {
    const e = useMoneda();
    const r = rango(plan);
    const clases = `pre-c-precio ${className}`.trim();
    const soles = esSoles(e);

    // otra moneda: si la cifra no entra en la caja de su padre, se achica
    const cifras = useRef<HTMLSpanElement>(null);
    useCabe(cifras, !soles, e);

    if (!r) {
        return (
            <span className={clases} data-tam={tam} data-cola={cola} data-medida="">
                <span className="pre-c-precio-v" aria-hidden="true">
                    <b>{plan.precio}</b>
                </span>
                <span className="sr-only">{precioLeido(plan)}</span>
            </span>
        );
    }

    const anima = cuenta && soles && r.desde < 1000;
    const usd = enDolares(e, r.desde, r.hasta);
    return (
        <span className={clases} data-tam={tam} data-cola={cola} data-precio="">
            {/* key: al cambiar de moneda se monta de nuevo (el contador de
                Revelador reescribe el texto y React perderia el nodo) */}
            <span key={e.m.codigo} ref={cifras} className="pre-c-precio-v" aria-hidden="true">
                <small className="pre-c-precio-mon">{e.m.simbolo}</small>
                {anima ? (
                    <b data-cuenta={r.desde} data-dura="1100" style={{ '--cifras': String(r.desde).length } as CSSProperties}>
                        {cifra(e, r.desde)}
                    </b>
                ) : (
                    <b>{cifra(e, r.desde)}</b>
                )}
                <span className="pre-c-precio-cola">– {cifra(e, r.hasta)}</span>
            </span>
            {usd && (
                <span className="pre-c-precio-usd" aria-hidden="true">
                    {usd}
                </span>
            )}
            <span className="sr-only">{precioLeido(plan, e)}</span>
        </span>
    );
}
