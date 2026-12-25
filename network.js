// Initialize Three.js Scenes when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    
    /* =========================================
       1. Neural Network Background (Hero)
       ========================================= */
    /* =========================================
       1. Realistic 3D Liquid Wave Background (Hero)
       ========================================= */
    const initNetworkBackground = () => {
        const container = document.getElementById('canvas-container');
        if (!container) return;

        const scene = new THREE.Scene();
        // Add subtle fog to blend the edges into the dark background
        scene.fog = new THREE.FogExp2(0x050505, 0.0015);
        
        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 2000);
        // Position camera to look across the landscape
        camera.position.set(0, 200, 400);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Grid Dimensions for the Wave
        const SEPARATION = 30;
        // Fewer particles on small / touch screens to keep phones smooth
        const isSmall = window.innerWidth < 768;
        const AMOUNTX = isSmall ? 60 : 100;
        const AMOUNTY = isSmall ? 60 : 100;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const numParticles = AMOUNTX * AMOUNTY;
        const positions = new Float32Array(numParticles * 3);
        const scales = new Float32Array(numParticles);
        const colors = new Float32Array(numParticles * 3);

        const color1 = new THREE.Color(0x4ade80); // Neon Green
        const color2 = new THREE.Color(0x3b82f6); // Deep Blue
        const color3 = new THREE.Color(0xa855f7); // Purple

        let i = 0;
        for (let ix = 0; ix < AMOUNTX; ix++) {
            for (let iy = 0; iy < AMOUNTY; iy++) {
                // Centered coordinates
                const x = ix * SEPARATION - ((AMOUNTX * SEPARATION) / 2);
                const z = iy * SEPARATION - ((AMOUNTY * SEPARATION) / 2);

                positions[i * 3] = x;
                positions[i * 3 + 1] = 0; // Y will be animated
                positions[i * 3 + 2] = z;

                scales[i] = 1;

                // Mix colors based on position to create a gradient field
                const mixRatioX = ix / AMOUNTX;
                const mixRatioY = iy / AMOUNTY;
                
                const mixedColor = new THREE.Color();
                mixedColor.lerpColors(color1, color2, mixRatioX);
                mixedColor.lerp(color3, mixRatioY);

                colors[i * 3] = mixedColor.r;
                colors[i * 3 + 1] = mixedColor.g;
                colors[i * 3 + 2] = mixedColor.b;

                i++;
            }
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // Custom shader material for perfect circular, glowing particles
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 }
            },
            vertexShader: `
                attribute float scale;
                attribute vec3 color;
                varying vec3 vColor;
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    // Scale particles based on depth and custom scale attribute
                    gl_PointSize = scale * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                void main() {
                    // Create soft circular particles
                    float dist = length(gl_PointCoord - vec2(0.5));
                    if (dist > 0.5) discard;
                    // Soft edge glow
                    float alpha = 1.0 - (dist * 2.0);
                    gl_FragColor = vec4(vColor, alpha * 0.8);
                }
            `,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(geometry, material);
        scene.add(particles);

        let mouseX = 0;
        let mouseY = 0;
        const windowHalfX = window.innerWidth / 2;
        const windowHalfY = window.innerHeight / 2;

        document.addEventListener('mousemove', (event) => {
            mouseX = event.clientX - windowHalfX;
            mouseY = event.clientY - windowHalfY;
        });

        let count = 0;

        // Only animate while the hero is on screen and the tab is visible
        let heroVisible = true;
        let rafId = null;
        const hero = document.getElementById('hero');
        if (hero && 'IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                heroVisible = entry.isIntersecting;
                container.style.opacity = heroVisible ? '1' : '0.25';
                if (heroVisible && !rafId && !document.hidden) animate();
            }, { threshold: 0 }).observe(hero);
        }
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && heroVisible && !rafId) animate();
        });

        const animate = () => {
            rafId = null;
            if (document.hidden || !heroVisible) return;
            if (!reduceMotion) rafId = requestAnimationFrame(animate);

            // Subtle parallax based on mouse
            camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05;
            camera.position.y += (-mouseY * 0.5 + 200 - camera.position.y) * 0.05;
            camera.lookAt(scene.position);

            const positions = particles.geometry.attributes.position.array;
            const scales = particles.geometry.attributes.scale.array;

            // Animate the wave
            let i = 0;
            for (let ix = 0; ix < AMOUNTX; ix++) {
                for (let iy = 0; iy < AMOUNTY; iy++) {
                    // Complex wave math combining sine/cosine over X and Z
                    const waveX = Math.sin((ix + count) * 0.3) * 50;
                    const waveZ = Math.sin((iy + count) * 0.5) * 50;
                    const waveXZ = Math.cos((ix + iy + count) * 0.2) * 30;
                    
                    positions[i * 3 + 1] = waveX + waveZ + waveXZ;
                    
                    // Pulse size based on height
                    scales[i] = (Math.sin((ix + count) * 0.3) + 1) * 3 +
                                (Math.sin((iy + count) * 0.5) + 1) * 3;

                    i++;
                }
            }

            particles.geometry.attributes.position.needsUpdate = true;
            particles.geometry.attributes.scale.needsUpdate = true;

            count += 0.03;

            renderer.render(scene, camera);
        };

        animate();

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    };

    // Initialize Hero Background
    initNetworkBackground();
});
