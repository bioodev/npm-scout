import * as THREE from 'three';
// @ts-ignore
import vertexSrc from '../shaders/vertex.glsl?raw';
// @ts-ignore
import fragmentSrc from '../shaders/fragment.glsl?raw';

let cleanup: (() => void) | null = null;

const init = () => {
    if (cleanup) return; // ya iniciado: evita un segundo canvas
    const bg = document.getElementById('hero_bg');
    if (!bg) return;

    const shapeAttr = bg.getAttribute('data-shape') || 'diamond';
    const pixelSizeAttr = bg.getAttribute('data-pixel-size') || '4';
    let inkAttr = bg.getAttribute('data-ink') || '#000000';

    const SHAPE_MAP: Record<string, number> = {
        square: 0,
        circle: 1,
        triangle: 2,
        diamond: 3,
    };

    const canvas = document.createElement('canvas');
    // Try WebGL2 first, fallback to WebGL1 if needed, though shader uses some newer syntax potentially
    const gl = canvas.getContext('webgl2');
    if (!gl) {
        console.error('WebGL2 not supported');
        return;
    }

    const renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        antialias: true,
        alpha: true
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    canvas.setAttribute('aria-hidden', 'true');
    bg.appendChild(canvas);

    const MAX_CLICKS = 10;
    const uniforms = {
        uResolution: { value: new THREE.Vector2() },
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(inkAttr) },
        uClickPos: { value: Array.from({ length: MAX_CLICKS }, () => new THREE.Vector2(-1, -1)) },
        uClickTimes: { value: new Float32Array(MAX_CLICKS) },
        uShapeType: { value: SHAPE_MAP[shapeAttr] ?? 3 },
        uPixelSize: { value: parseFloat(pixelSizeAttr) || 4 },
    };

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const material = new THREE.ShaderMaterial({
        vertexShader: vertexSrc,
        fragmentShader: fragmentSrc,
        uniforms,
        transparent: true,
    });

    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(plane);

    let clickIx = 0;
    const handlePointerDown = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const fx = (e.clientX - rect.left) * (canvas.width / rect.width);
        const fy = (rect.height - (e.clientY - rect.top)) * (canvas.height / rect.height);

        uniforms.uClickPos.value[clickIx].set(fx, fy);
        uniforms.uClickTimes.value[clickIx] = uniforms.uTime.value;
        clickIx = (clickIx + 1) % MAX_CLICKS;
    };
    canvas.addEventListener('pointerdown', handlePointerDown);

    let raf = 0;
    const resize = () => {
        const w = bg.clientWidth;
        const h = bg.clientHeight;
        renderer.setSize(w, h, false);
        uniforms.uResolution.value.set(w, h);
        if (!raf) renderer.render(scene, camera); // fotograma estático tras redimensionar
    };
    window.addEventListener('resize', resize);
    resize();

    const clock = new THREE.Clock();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true; // canvas dentro del viewport
    const animate = () => {
        uniforms.uTime.value = clock.getElapsedTime();
        renderer.render(scene, camera);
        raf = requestAnimationFrame(animate);
    };
    // Bucle activo solo si el usuario admite movimiento, la pestaña está visible y el canvas en pantalla.
    const sync = () => {
        const shouldRun = !reduceMotion.matches && !document.hidden && visible;
        if (shouldRun && !raf) {
            clock.start();
            animate();
        } else if (!shouldRun && raf) {
            cancelAnimationFrame(raf);
            raf = 0;
        }
        // Con movimiento reducido (o en pausa) queda un fotograma estático.
        if (!raf) {
            uniforms.uTime.value = 0;
            renderer.render(scene, camera);
        }
    };
    const io = new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        sync();
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    reduceMotion.addEventListener('change', sync);
    sync();

    // Theme observer
    const updateThemeColors = () => {
        const isDark = document.documentElement.classList.contains('dark');
        // Musgo sobre papel (claro) y musgo aclarado sobre noche (oscuro), atenuados
        const newColor = isDark ? '#6FA595' : '#2F5D50';

        // Update uniform
        uniforms.uColor.value.set(newColor);

        // Update background color of container if needed, but we handle that with CSS classes usually
        // However, the guide suggests setting bg color on the div. 
        // We will let CSS handle the div background and only update the "ink" color here.
    };

    // Initial check
    updateThemeColors();

    // Observe class changes on html element
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                updateThemeColors();
            }
        });
    });
    observer.observe(document.documentElement, { attributes: true });

    // Liberación completa: rAF, listeners, observer y contexto WebGL (sin fugas entre navegaciones).
    cleanup = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        io.disconnect();
        document.removeEventListener('visibilitychange', sync);
        reduceMotion.removeEventListener('change', sync);
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('pointerdown', handlePointerDown);
        observer.disconnect();
        plane.geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
        cleanup = null;
    };
};

const destroy = () => cleanup?.();

// ClientRouter: el módulo se evalúa una sola vez, así que el ciclo de vida va con sus eventos.
// Se destruye antes de reemplazar el DOM y se recrea si la página nueva tiene el fondo.
document.addEventListener('astro:before-swap', destroy);
document.addEventListener('astro:page-load', init);

// Carga directa (o módulo evaluado después de astro:page-load): init es idempotente.
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
