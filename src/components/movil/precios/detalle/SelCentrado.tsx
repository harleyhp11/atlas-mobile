'use client';

import { useEffect } from 'react';

/* El selector de planes del hero se desliza de lado (seis planes no entran
   en el ancho de un celular): al cargar, el plan abierto queda centrado.
   Solo mueve la pildora, nunca la pagina. */
export function SelCentrado() {
    useEffect(() => {
        const ul = document.querySelector<HTMLElement>('.pre-dt-sel ul');
        const a = ul?.querySelector<HTMLElement>('[aria-current="page"]');
        if (!ul || !a || ul.scrollWidth <= ul.clientWidth) return;
        ul.scrollLeft = a.offsetLeft + a.offsetWidth / 2 - ul.clientWidth / 2;
    }, []);
    return null;
}
