import * as THREE from 'three';
// @ts-ignore
import vertexSrc from '../shaders/vertex.glsl?raw';
// @ts-ignore
import fragmentSrc from '../shaders/fragment.glsl?raw';

const init = () => {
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

    const resize = () => {
        const w = bg.clientWidth;
        const h = bg.clientHeight;
        renderer.setSize(w, h, false);
        uniforms.uResolution.value.set(w, h);
    };
    window.addEventListener('resize', resize);
    resize();

    const clock = new THREE.Clock();
    const animate = () => {
        uniforms.uTime.value = clock.getElapsedTime();
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };
    animate();

    // Theme observer
    const updateThemeColors = () => {
        const isDark = document.documentElement.classList.contains('dark');
        // Define colors for light and dark modes
        // Dark mode: Cyan-500 (#06b6d4) for a cool, techy look that contrasts with the indigo text
        // Light mode: Indigo-300 (#a5b4fc) for a soft, complementary background
        const newColor = isDark ? '#06b6d4' : '#a5b4fc';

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
};

// Run init when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
