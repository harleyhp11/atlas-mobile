'use client';

import { useRef } from 'react';
import { cifra, enDolares, esSoles, MONEDAS, monto, notaPrecios, valor } from './moneda';
import { useCabe } from './useCabe';
import { elegirMoneda, useMoneda } from './useMoneda';
import './moneda.css';

/* Piezas chicas de precio que se convierten a la moneda de quien visita.
   Todas llevan data-precio: el script del <head> las esconde mientras
   llegan las tasas (moneda.ts, SCRIPT_MONEDA). Los precios de los planes
   tienen su propio componente, precios/comun/PrecioPlan.tsx. */

/** «Desde S/ 900» o «Desde $ 420.000», con «≈ US$ 260» debajo si `dolares` */
export function PrecioDesde({ soles, prefijo = 'Desde', dolares, className }: { soles: number; prefijo?: string; dolares?: boolean; className?: string }) {
    const e = useMoneda();
    const usd = dolares ? enDolares(e, soles) : null;
    return (
        <span className={className} data-precio="">
            {prefijo ? `${prefijo} ` : ''}
            {monto(e, soles)}
            {usd && <small className="m-precio-usd">{usd}</small>}
        </span>
    );
}

/** el «desde» del bento de la home: simbolo y cifra; en soles la cifra cuenta (Revelador) */
export function CifraEntrada({ soles }: { soles: number }) {
    const e = useMoneda();
    const n = valor(e, soles);
    // «$ 280.000» no entra en la baldosa como «S/ 600»: en una linea y achicado
    const caja = useRef<HTMLSpanElement>(null);
    useCabe(caja, !esSoles(e), e);
    return (
        <span ref={caja} data-precio="" style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {e.m.simbolo}{' '}
            {esSoles(e) ? (
                <span key="PEN" data-cuenta={n}>
                    {n}
                </span>
            ) : (
                // otra moneda: sin contador (escribiria «420000» sin separador)
                <span key={e.m.codigo}>{cifra(e, soles)}</span>
            )}
        </span>
    );
}

/** «Ver precios en [Pesos argentinos ▾]»: por si el pais se adivino mal (VPN, viaje) */
export function SelectorMoneda({ className = '' }: { className?: string }) {
    const e = useMoneda();
    return (
        <label className={`m-moneda ${className}`.trim()}>
            <span>Ver precios en</span>
            <span className="m-moneda-caja">
                <select value={e.m.codigo} onChange={(ev) => elegirMoneda(ev.target.value)}>
                    {MONEDAS.map((m) => (
                        <option key={m.codigo} value={m.codigo}>
                            {m.nombre.charAt(0).toUpperCase() + m.nombre.slice(1)} ({m.simbolo})
                        </option>
                    ))}
                </select>
                <svg viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </span>
        </label>
    );
}

/** la nota legal de los precios, en la moneda en pantalla, con el selector debajo */
export function NotaPrecios({ base, className }: { base: string; className?: string }) {
    const e = useMoneda();
    return (
        <>
            <p className={className} data-precio="">
                {notaPrecios(e, base)}
            </p>
            <SelectorMoneda />
        </>
    );
}

