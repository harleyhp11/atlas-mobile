'use client';

import { useEffect, useRef, useState } from 'react';
import { CintaPlanes } from './CintaPlanes';
import './precios.css';

/* La entrada de /servicios en el celular: «Nuestros / Servicios».

   Es el hero «Vante» que paso Harley, llevado al celular. Todo sale de un
   solo numero, el avance `p` (0 → 1, suavizado), que aqui NO lo mueve el
   scroll: corre solo con el tiempo, desde que se llega (DURA), sobre una
   pantalla de alto completo:
     · las dos lineas del titular cruzan la pantalla en sentidos opuestos;
     · una cinta de tarjetas con video viaja por un riel fijo en 3D: entra
       chica por abajo, pasa cerca en un arco suave, rodea el borde y se va
       por arriba;
     · al dejar el riel, cada tarjeta vuela a su lugar en una grilla de
       2 × 3 y una linea fina se dibuja entre las filas.
   Mientras corre, el scroll queda bloqueado y abajo hay un «Saltar»; al
   terminar se suelta y abajo entra la cinta «PLANES / Y PRECIOS», cada
   linea desde un lado (lleva a #planes): el scroll es para bajar a los
   precios. Si se llega con la
   pagina ya bajada, con /servicios#planes o volviendo atras desde el
   detalle de un plan, va directo al final y no bloquea nada.

   Cambios para el celular: la camara mantiene fijo el ancho visible (como
   el original bajo 16:9), pero en una pantalla alta eso deja la cinta como
   una franja delgada, asi que el riel se abre en vertical (ys) y las
   tarjetas crecen (k). La grilla es de 2 columnas. Sin hover (es tactil).

   Los videos son los del codigo original (pedido de Harley), servidos desde
   su R2 con CORS abierto: si algun dia los bajan, la tarjeta queda en el
   gris oscuro de espera. Cada video solo corre mientras su tarjeta se ve.

   three.js entra con import() recien en esta pagina. Con movimiento
   reducido, o sin WebGL, queda el titular quieto y no se bloquea nada.

   Despues (2026-12, pedido de Harley): cuando termina y ya se vio la cinta
   «PLANES / Y PRECIOS» (ESPERA), la pagina se desliza sola hasta #planes
   («¿Qué necesita tu negocio?» y las tarjetas). El deslizamiento es en
   parallax: la entrada se queda atras a medio paso, se achica y se apaga,
   y la seccion de planes sube encima como una hoja (planes.css). El
   parallax tambien acompaña el scroll con el dedo. Si la persona toca,
   desliza o usa el teclado antes, no se la arrastra a ningun lado.

   Y una vez que se llega a los planes, la entrada se va para siempre
   (data-fuera): queda solo un respiro del alto de la cabecera, el scroll
   se compensa en el mismo cuadro (nada salta) y ya no se puede volver a
   subir a ver los videos. El h1 sigue en la pagina, solo para lectores. */

const R2 = 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/';
const WORK = [
    ['Roadster 3D', 'designs/roadster-3d-car-landing.mp4'],
    ['Living Portrait', 'aaaf/living-portrait-hero.mp4'],
    ['Particle Self', 'aaaf/oraciteslArea.mp4'],
    ['Robot Jellyfish', 'aaaf/medusa-jellyfish-hero.mp4'],
    ['Ink Reveal', 'designs/ink-reveal-hover.mp4'],
    ['Space Voyage', 'designs/space-voyage-video.mp4'],
    ['Helion Dispatch', 'designs/helion-dispatch-landing.mp4'],
    ['Honey Bee', 'designs/honey-bee-melli-landing.mp4'],
] as const;

const DURA = 4500; // ms de la entrada completa (p de 0 a 1); Harley la pidio mas rapida dos veces
const LIBRE = 0.86; // desde aqui la grilla ya esta quieta: se suelta el scroll
const ESPERA = 2000; // ms con la cinta a la vista antes de deslizar a #planes
const DESLIZA = 1500; // ms del deslizamiento hasta #planes

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// el alto de la cabecera + 12 (--cab, movil.css): lo que queda de la entrada plegada
const espacioCabecera = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cab')) || 68) + 12;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

const VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;

type Estado = 'corre' | 'listo' | 'quieto';

export function IntroPrecios() {
    const caja = useRef<HTMLDivElement>(null);
    const lienzo = useRef<HTMLCanvasElement>(null);
    const saltar = useRef<() => void>(() => {});
    const [estado, setEstado] = useState<Estado>('corre');
    // false si se llego con la pagina ya bajada, a #planes o volviendo atras:
    // ahi no se desliza sola
    const autoOk = useRef(true);

    /* parallax: mientras la pagina baja, la entrada se queda atras a medio
       paso, se achica y se apaga; la seccion de planes sube encima. Al
       llegar a los planes, la entrada se pliega (ver arriba) */
    useEffect(() => {
        const el = caja.current;
        if (!el) return;
        const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let pedido = false;
        // si se suelta el scroll pasada la mitad de la entrada, termina de
        // bajar solo hasta los planes (y ahi se pliega); un toque lo corta
        let espera = 0;
        let rafIman = 0;
        const soltarIman = () => cancelAnimationFrame(rafIman);
        const iman = () => {
            const h = el.offsetHeight || 1;
            const fin = h - espacioCabecera();
            const desde = scrollY;
            if ('fuera' in el.dataset || desde < h * 0.35 || desde >= fin) return;
            const t0 = performance.now();
            const dura = quieto ? 0 : 420;
            const paso = (ahora: number) => {
                if ('fuera' in el.dataset) return; // ya se plego: no empujar mas
                const x = dura ? Math.min(1, (ahora - t0) / dura) : 1;
                const e = 1 - (1 - x) ** 3;
                scrollTo({ top: desde + (fin - desde) * e, behavior: 'instant' });
                if (x < 1) rafIman = requestAnimationFrame(paso);
            };
            rafIman = requestAnimationFrame(paso);
        };
        const pintar = () => {
            pedido = false;
            if ('fuera' in el.dataset) return;
            const h = el.offsetHeight || 1;
            const aire = espacioCabecera();
            if (scrollY >= h - aire) {
                const y = scrollY;
                el.dataset.fuera = '';
                el.style.transform = '';
                el.style.opacity = '';
                // lo plegado (h − aire) se descuenta del scroll: los planes no
                // se mueven. Si quedaria apenas bajo la cabecera (se llego con
                // #planes), arriba del todo
                const nuevo = y - (h - aire);
                scrollTo({ top: nuevo <= aire + 1 ? 0 : nuevo, behavior: 'instant' });
                return;
            }
            if (quieto) return;
            const y = Math.min(Math.max(scrollY, 0), h);
            const k = y / h;
            el.style.transform = y > 0 ? `translate3d(0, ${(y * 0.55).toFixed(1)}px, 0) scale(${(1 - 0.08 * k).toFixed(4)})` : '';
            el.style.opacity = y > 0 ? (1 - 0.85 * k).toFixed(3) : '';
        };
        const alScroll = () => {
            if (!pedido) {
                pedido = true;
                requestAnimationFrame(pintar);
            }
            window.clearTimeout(espera);
            espera = window.setTimeout(iman, 200);
        };
        pintar();
        addEventListener('scroll', alScroll, { passive: true });
        addEventListener('touchstart', soltarIman, { passive: true });
        addEventListener('wheel', soltarIman, { passive: true });
        return () => {
            window.clearTimeout(espera);
            soltarIman();
            removeEventListener('scroll', alScroll);
            removeEventListener('touchstart', soltarIman);
            removeEventListener('wheel', soltarIman);
        };
    }, []);

    /* al terminar la entrada: un respiro con la cinta y la pagina baja sola
       hasta #planes; cualquier toque, rueda o tecla lo cancela */
    useEffect(() => {
        if (estado !== 'listo' || !autoOk.current) return;
        let cancelado = false;
        let raf = 0;
        const cancelar = () => {
            cancelado = true;
            cancelAnimationFrame(raf);
        };
        const eventos = ['touchstart', 'wheel', 'keydown', 'pointerdown'] as const;
        eventos.forEach((ev) => addEventListener(ev, cancelar, { passive: true }));
        const t = window.setTimeout(() => {
            const pl = document.getElementById('planes');
            if (cancelado || !pl || scrollY > 40) return;
            const desde = scrollY;
            // los planes quedan justo bajo la cabecera: al plegarse la
            // entrada, el scroll vuelve a 0 sin que nada se mueva
            const hasta = pl.getBoundingClientRect().top + scrollY - espacioCabecera();
            const t0 = performance.now();
            const paso = (ahora: number) => {
                // cancelado, o la entrada ya se plego (puede pasar un cuadro
                // antes del final): no empujar mas el scroll
                if (cancelado || (caja.current && 'fuera' in caja.current.dataset)) return;
                const x = Math.min(1, (ahora - t0) / DESLIZA);
                const e = x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
                scrollTo({ top: desde + (hasta - desde) * e, behavior: 'instant' });
                if (x < 1) raf = requestAnimationFrame(paso);
            };
            raf = requestAnimationFrame(paso);
        }, ESPERA);
        return () => {
            window.clearTimeout(t);
            cancelar();
            eventos.forEach((ev) => removeEventListener(ev, cancelar));
        };
    }, [estado]);

    useEffect(() => {
        const intro = caja.current;
        const canvas = lienzo.current;
        if (!intro || !canvas) return;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setEstado('quieto');
            return;
        }

        const $ = <T extends HTMLElement>(sel: string) => intro.querySelector<T>(sel)!;
        const l1 = $('.pre-l1');
        const l2 = $('.pre-l2');
        const cap = $('.pre-cap');
        const primeros = [$('.pre-glow'), $('.pre-cross')];
        const reglas = [...intro.querySelectorAll<HTMLElement>('.pre-regla')];

        // el scroll queda quieto mientras corre la entrada
        const html = document.documentElement;
        let bloqueado = false;
        const bloquear = (si: boolean) => {
            if (si === bloqueado) return;
            bloqueado = si;
            html.style.overflow = si ? 'hidden' : '';
            document.body.style.overflow = si ? 'hidden' : '';
        };

        let vivo = true;
        let raf = 0;

        /* ---------- el reloj de la entrada (no el scroll): arranca apenas se
           llega, sin esperar a three ni a los videos; el titular ya se mueve
           y la cinta entra cuando el 3D este listo (al .14, de sobra) */
        let target = 0;
        let p = 0;
        let t0 = -1; // se fija en el primer cuadro pintado, no al montar
        let pausado = 0; // ms descontados por tirones
        let terminado = false;
        // si se llega con la pagina ya bajada, con #planes o volviendo atras desde
        // un detalle: directo al final, sin bloquear el scroll
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        const yaBajado = scrollY > 40 || location.hash === '#planes' || nav?.type === 'back_forward';
        autoOk.current = !yaBajado;
        if (yaBajado) {
            t0 = performance.now() - DURA;
            target = p = 1;
            if (location.hash === '#planes' && scrollY < 40)
                requestAnimationFrame(() => document.getElementById('planes')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
        } else bloquear(true);
        const terminar = () => {
            if (terminado) return;
            terminado = true;
            bloquear(false);
            setEstado('listo');
        };
        saltar.current = () => {
            t0 = performance.now() - DURA;
        };

        const pintarDom = (pp: number) => {
            // el titular cruza la pagina, cada linea hacia su lado
            const rise = 1 - out(span(pp, 0, 0.12));
            // hasta 112vw y no 76: en el celular las palabras ocupan casi todo
            // el ancho y con 76 asomaban por los bordes sobre la grilla
            const run = mix(-50, 112, span(pp, 0, 0.58));
            l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
            l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
            cap.style.opacity = String(1 - span(pp, 0.52, 0.57));
            cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
            const a = String(1 - span(pp, 0, 0.05));
            primeros.forEach((el) => (el.style.opacity = a));
            const regla = ease(span(pp, 0.72, 0.86));
            reglas.forEach((el) => (el.style.transform = `scaleX(${regla})`));
        };

        // lo que pone three cuando carga
        let pintar3d: ((pp: number) => void) | null = null;
        let resize3d = () => {};
        let pausar3d = () => {};
        let limpiar3d = () => {};

        /* ---------- bucle: mientras la entrada este en pantalla (los videos
           de la grilla siguen corriendo al terminar) */
        let enPantalla = true;
        let ultimo = performance.now();
        const loop = () => {
            raf = 0;
            const ahora = performance.now();
            const hueco = ahora - ultimo;
            const dt = Math.min(0.1, hueco / 1000);
            ultimo = ahora;
            // el reloj arranca con el primer cuadro (la carga de la pagina no se
            // come la entrada) y no avanza durante un tiron largo del hilo (three
            // compilando, por ejemplo): asi la entrada se ve entera
            if (t0 < 0) t0 = ahora;
            else if (hueco > 250 && pausado < 2500) {
                // con tope: en un equipo lento de verdad no se alarga sin fin
                pausado += hueco - 16;
                t0 += hueco - 16;
            }
            target = clamp((ahora - t0) / DURA);
            // el .09 por cuadro del original, a 60 fps, sin importar los Hz
            p += (target - p) * (1 - Math.pow(1 - 0.09, dt * 60));
            if (Math.abs(target - p) < 0.00005) p = target;
            if (p >= LIBRE) terminar();
            pintarDom(p);
            pintar3d?.(p);
            if (enPantalla && vivo) raf = requestAnimationFrame(loop);
        };
        const pedir = () => {
            if (!raf && enPantalla && vivo) {
                ultimo = performance.now();
                raf = requestAnimationFrame(loop);
            }
        };
        const io = new IntersectionObserver(([e]) => {
            enPantalla = e.isIntersecting;
            if (!enPantalla) pausar3d();
            pedir();
        });
        // el lienzo y no la caja: plegada la entrada, el lienzo se oculta y
        // el 3D deja de pintar aunque la franja de arriba siga en pantalla
        io.observe(canvas);
        const alResize = () => {
            resize3d();
            pedir();
        };
        addEventListener('resize', alResize);
        pedir();

        // sin WebGL: titular quieto, sin bloqueo
        const sinWebGL = () => {
            vivo = false;
            cancelAnimationFrame(raf);
            bloquear(false);
            [l1, l2, cap, ...primeros, ...reglas].forEach((el) => {
                el.style.transform = '';
                el.style.opacity = '';
            });
            setEstado('quieto');
        };

        import('three').then((THREE) => {
            if (!vivo) return;

            let renderer: InstanceType<typeof THREE.WebGLRenderer>;
            try {
                renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
            } catch {
                sinWebGL();
                return;
            }
            renderer.setClearColor(0, 0);
            renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
            const scene = new THREE.Scene();
            const FOV = 35;
            const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

            /* ---------- medidas que dependen de la pantalla */
            let W = 1;
            let H = 1;
            let asp = 1;
            let cols = 3;
            let rows = 2;
            let tanH = 0.3153;
            let ys = 1; // apertura vertical del riel
            let k = 1; // escala de las tarjetas
            let CARD_W = 2.1;
            let CARD_H = 1.32;
            let STEP = CARD_W + 0.03;

            /* ---------- el riel: fijo, la cinta solo se desliza por el */
            const SAMPLES = 1200;
            const pathP: InstanceType<typeof THREE.Vector3>[] = [];
            const pathT: InstanceType<typeof THREE.Vector3>[] = [];
            const PH0 = -1.5;
            const PH1 = Math.PI * 2 + 1.35;
            let PATH_L = 1;
            const buildPath = () => {
                const pts = [];
                for (let i = 0; i <= 160; i++) {
                    const t = i / 160;
                    const ph = mix(PH0, PH1, t);
                    const cs = Math.cos(ph);
                    const u = 2 * t - 1;
                    // un arco suave cerca de la camara y tramos largos lejos, detras
                    const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
                    const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
                    pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * 0.561, 0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63 * ys, -depth));
                }
                const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
                path.arcLengthDivisions = 1500;
                PATH_L = path.getLength();
                pathP.length = pathT.length = 0;
                for (let i = 0; i <= SAMPLES; i++) {
                    const u = i / SAMPLES;
                    pathP.push(path.getPointAt(u));
                    pathT.push(path.getTangentAt(u));
                }
            };
            const at = (s: number, op: InstanceType<typeof THREE.Vector3>, ot: InstanceType<typeof THREE.Vector3>) => {
                const f = clamp(s / PATH_L) * SAMPLES;
                const i = Math.min(SAMPLES - 1, Math.floor(f));
                const r = f - i;
                op.lerpVectors(pathP[i], pathP[i + 1], r);
                ot.lerpVectors(pathT[i], pathT[i + 1], r).normalize();
            };

            /* ---------- las tarjetas, cada una con su video */
            const NX = 28;
            const NY = 3;
            const cards = WORK.map(([title, src], i) => {
                const v = document.createElement('video');
                Object.assign(v, { crossOrigin: 'anonymous', muted: true, loop: true, playsInline: true, preload: 'auto', src: R2 + src });
                v.setAttribute('playsinline', '');
                v.setAttribute('muted', '');
                const tex = new THREE.VideoTexture(v);
                tex.colorSpace = THREE.NoColorSpace;
                tex.minFilter = THREE.LinearFilter;
                tex.magFilter = THREE.LinearFilter;
                tex.generateMipmaps = false;
                const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
                const mat = new THREE.ShaderMaterial({
                    vertexShader: VS,
                    fragmentShader: FS,
                    transparent: true,
                    side: THREE.DoubleSide,
                    uniforms: {
                        map: { value: tex },
                        cover: { value: new THREE.Vector2(1, 1) },
                        aspect: { value: CARD_W / CARD_H },
                        ready: { value: 0 },
                        radius: { value: 0.018 },
                    },
                });
                const mesh = new THREE.Mesh(geo, mat);
                mesh.frustumCulled = false;
                mesh.visible = false;
                scene.add(mesh);
                const c = { i, title, v, tex, geo, mat, mesh, va: 16 / 9 };
                v.addEventListener('loadeddata', () => {
                    c.va = v.videoWidth / v.videoHeight;
                    ajustarCover(c);
                    mat.uniforms.ready.value = 1;
                });
                return c;
            });
            const ajustarCover = (c: (typeof cards)[number]) => {
                const ca = CARD_W / CARD_H;
                c.mat.uniforms.aspect.value = ca;
                c.mat.uniforms.cover.value.set(c.va > ca ? ca / c.va : 1, c.va > ca ? 1 : c.va / ca);
            };

            /* ---------- la grilla */
            const GZ = 8;
            const grid = (i: number) => {
                const vh = 2 * GZ * tanH;
                const vw = vh * asp;
                const gw = vw * (cols === 3 ? 0.74 : 0.88);
                const gap = gw * (cols === 3 ? 0.017 : 0.03);
                const cw = (gw - gap * (cols - 1)) / cols;
                const ch = cw / (CARD_W / CARD_H);
                const gh = ch * rows + gap * 1.6 * (rows - 1);
                const c = i % cols;
                const r = Math.floor(i / cols);
                return { x: -gw / 2 + cw / 2 + c * (cw + gap), y: gh / 2 - ch / 2 - r * (ch + gap * 1.6), w: cw, h: ch, vw, vh, c, r, gap };
            };

            const resize = () => {
                W = intro.clientWidth;
                H = intro.clientHeight;
                asp = W / H;
                renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
                renderer.setSize(W, H, false);
                camera.aspect = asp;
                camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
                camera.updateProjectionMatrix();
                tanH = Math.tan((camera.fov * Math.PI) / 360);
                cols = asp < 0.9 ? 2 : 3;
                rows = asp < 0.9 ? 3 : 2;
                // en pantalla alta: el riel se abre en vertical y las tarjetas crecen
                ys = clamp((0.561 / asp / 0.3153) * 0.5, 1, 2.1);
                k = asp < 0.9 ? 1.4 : 1;
                CARD_W = 2.1 * k;
                CARD_H = 1.32 * k;
                STEP = CARD_W + 0.03 * k;
                cards.forEach(ajustarCover);
                buildPath();
                // las lineas entre filas, a la altura real de cada hueco
                const g0 = grid(0);
                reglas.forEach((el, j) => {
                    if (j >= rows - 1) return void (el.style.display = 'none');
                    el.style.display = '';
                    const yHueco = g0.y - g0.h / 2 - j * (g0.h + g0.gap * 1.6) - (g0.gap * 1.6) / 2;
                    el.style.top = `${(0.5 - yHueco / g0.vh) * 100}%`;
                });
            };
            resize();

            /* ---------- poses */
            const op = new THREE.Vector3();
            const ot = new THREE.Vector3();
            const up = new THREE.Vector3();
            const Y = new THREE.Vector3(0, 1, 0);
            const vp = new THREE.Vector3();
            const poseRibbon = (c: (typeof cards)[number], head: number) => {
                const pos = c.geo.attributes.position;
                const centre = head - c.i * STEP;
                for (let iy = 0; iy <= NY; iy++)
                    for (let ix = 0; ix <= NX; ix++) {
                        const kk = iy * (NX + 1) + ix;
                        const lu = ix / NX - 0.5;
                        const lv = 0.5 - iy / NY;
                        at(centre + lu * CARD_W, op, ot);
                        // la hoja siempre derecha: el arriba es Y, perpendicular a la tangente
                        up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
                        vp.copy(op).addScaledVector(up, lv * CARD_H);
                        pos.setXYZ(kk, vp.x, vp.y, vp.z);
                    }
                pos.needsUpdate = true;
            };
            const poseGrid = (c: (typeof cards)[number], q: number) => {
                const g = grid(c.i);
                const pos = c.geo.attributes.position;
                // cada una llega desde su lado: la columna de afuera, de costado;
                // las filas de arriba desde arriba y la de abajo desde abajo
                const lado = (g.c - (cols - 1) / 2) * (cols === 3 ? 1.2 : 2);
                const dy = g.r < rows / 2 ? 1 : -1;
                const centro = cols === 3 && g.c === 1;
                const ox = lado * g.vw * (cols === 3 ? 0.62 : 0.4) * (1 - q);
                const oy = dy * g.vh * (centro ? 0.95 : 0.34) * (1 - q);
                const tilt = (1 - q) * 0.22 * (lado || 0.5) * dy;
                const cs = Math.cos(tilt);
                const sn = Math.sin(tilt);
                for (let iy = 0; iy <= NY; iy++)
                    for (let ix = 0; ix <= NX; ix++) {
                        const kk = iy * (NX + 1) + ix;
                        const x = (ix / NX - 0.5) * g.w;
                        const y = (0.5 - iy / NY) * g.h;
                        pos.setXYZ(kk, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs, -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI));
                    }
                pos.needsUpdate = true;
            };

            const RIB_A = 0.14;
            const RIB_B = 0.63;
            const render = (pp: number) => {
                // la cinta y despues la grilla
                const pr = span(pp, RIB_A, RIB_B);
                const total = PATH_L + cards.length * STEP;
                const head = mix(0, total, pr);
                for (const c of cards) {
                    const s = head - c.i * STEP;
                    const end = PATH_L - CARD_W;
                    if (s < end) {
                        c.mesh.visible = s > CARD_W;
                        if (c.mesh.visible) poseRibbon(c, head);
                    } else if (c.i < cols * rows) {
                        // cada tarjeta vuela a su lugar apenas deja el riel
                        const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / total);
                        const q = out(span(pp, st, st + 0.13));
                        c.mesh.visible = q > 0.001;
                        if (c.mesh.visible) poseGrid(c, q);
                    } else c.mesh.visible = false;
                }
                // cada video corre solo mientras su tarjeta se ve
                for (const c of cards) {
                    if (c.mesh.visible && c.v.paused) c.v.play().catch(() => {});
                    else if (!c.mesh.visible && !c.v.paused) c.v.pause();
                }
                renderer.render(scene, camera);
            };

            pintar3d = render;
            resize3d = resize;
            pausar3d = () => cards.forEach((c) => c.v.pause());
            limpiar3d = () => {
                for (const c of cards) {
                    c.v.pause();
                    c.v.removeAttribute('src');
                    c.v.load();
                    c.tex.dispose();
                    c.geo.dispose();
                    c.mat.dispose();
                }
                renderer.dispose();
            };
            pedir();
        });

        return () => {
            vivo = false;
            cancelAnimationFrame(raf);
            io.disconnect();
            removeEventListener('resize', alResize);
            bloquear(false);
            limpiar3d();
        };
    }, []);

    return (
        <div ref={caja} className={`pre-intro is-${estado}`} data-tono="oscuro">
            <h1 className="pre-h1" aria-label="Nuestros servicios">
                <span className="pre-hl pre-l1" aria-hidden="true">
                    <span>Nuestros</span>
                </span>
                <span className="pre-hl pre-l2" aria-hidden="true">
                    <span>Servicios</span>
                </span>
            </h1>
            <p className="pre-cap">Lo que cuesta, claro desde el inicio.</p>
            <div className="pre-glow" aria-hidden="true" />
            <div className="pre-cross" aria-hidden="true">
                <i>+</i>
            </div>
            <div className="pre-regla" aria-hidden="true" />
            <div className="pre-regla" aria-hidden="true" />
            <canvas ref={lienzo} className="pre-gl" aria-hidden="true" />
            <div className="pre-bot">
                {estado === 'corre' ? (
                    <button type="button" className="pre-bot-r pre-saltar" onClick={() => saltar.current()}>
                        Saltar
                    </button>
                ) : null}
            </div>
            {/* al terminar, abajo (donde iba la flecha): la cinta «PLANES / Y
                PRECIOS» entra desde los dos lados y lleva a #planes */}
            {estado !== 'corre' && <CintaPlanes />}
        </div>
    );
}
