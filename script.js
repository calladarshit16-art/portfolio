/**
 * DARSHIT CALLA PORTFOLIO - SCRIPT.JS
 * Antigravity Particle System & Interactions
 */

// --- GLOBAL VARIABLES ---
let scene, camera, renderer, particles, lines, octahedra = [], torus;
let mouseX = 0, mouseY = 0;
let scrollY = window.scrollY;

// --- INITIALIZATION ---
function init() {
    // Scene setup
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 10;

    renderer = new THREE.WebGLRenderer({
        canvas: document.querySelector('#bg-canvas'),
        antialias: true,
        alpha: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    // Create Particle System
    createParticles();
    
    // Create Wireframes
    createWireframes();

    // Event Listeners
    window.addEventListener('resize', onWindowResize);
    document.addEventListener('mousemove', onMouseMove);
    window.addEventListener('scroll', onScroll);

    // Start Animation Loop
    animate();

    // Initialize Intersection Observer for reveals
    initRevealObserver();

    // Initialize Custom Cursor
    initCustomCursor();
}

// --- PARTICLE SYSTEM ---
function createParticles() {
    const particleCount = 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const velocities = [];
    
    const palette = [
        new THREE.Color('#00f5d4'), // Teal
        new THREE.Color('#7b2fff'), // Purple
        new THREE.Color('#ff3cac'), // Pink
        new THREE.Color('#ffffff')  // White
    ];

    for (let i = 0; i < particleCount; i++) {
        // Random positions
        positions[i * 3] = (Math.random() - 0.5) * 30;     // X
        positions[i * 3 + 1] = (Math.random() - 0.5) * 30; // Y
        positions[i * 3 + 2] = (Math.random() - 0.5) * 20; // Z

        // Random colors from palette
        const color = palette[Math.floor(Math.random() * palette.length)];
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        // Custom properties for animation
        velocities.push({
            y: 0.005 + Math.random() * 0.01,
            phase: Math.random() * Math.PI * 2,
            amp: 0.01 + Math.random() * 0.02
        });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
    });

    particles = new THREE.Points(geometry, material);
    particles.userData.velocities = velocities;
    scene.add(particles);

    // Connecting Lines (80 segments)
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(80 * 2 * 3);
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    
    const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x00f5d4,
        transparent: true,
        opacity: 0.04
    });

    lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);
}

// --- WIREFRAMES ---
function createWireframes() {
    const palette = [0x00f5d4, 0x7b2fff, 0xff3cac, 0xffffff];
    
    // 5 Octahedra
    for (let i = 0; i < 5; i++) {
        const geometry = new THREE.OctahedronGeometry(Math.random() * 0.5 + 0.2);
        const material = new THREE.MeshBasicMaterial({
            color: palette[i % palette.length],
            wireframe: true,
            transparent: true,
            opacity: 0.06
        });
        const octa = new THREE.Mesh(geometry, material);
        octa.position.set(
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 10
        );
        octa.rotation.set(Math.random(), Math.random(), Math.random());
        octahedra.push(octa);
        scene.add(octa);
    }

    // 1 Torus
    const torusGeom = new THREE.TorusGeometry(1.5, 0.5, 8, 24);
    const torusMat = new THREE.MeshBasicMaterial({
        color: 0x00f5d4,
        wireframe: true,
        transparent: true,
        opacity: 0.08
    });
    torus = new THREE.Mesh(torusGeom, torusMat);
    torus.position.z = -8;
    scene.add(torus);
}

// --- ANIMATION LOOP ---
function animate() {
    requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    // Particles Motion
    const positions = particles.geometry.attributes.position.array;
    const vels = particles.userData.velocities;

    for (let i = 0; i < vels.length; i++) {
        // Vertical Drift (Antigravity)
        positions[i * 3 + 1] += vels[i].y;
        
        // Horizontal Sine Drift
        positions[i * 3] += Math.sin(time + vels[i].phase) * vels[i].amp;

        // Wrap-around
        if (positions[i * 3 + 1] > 15) positions[i * 3 + 1] = -15;
    }
    particles.geometry.attributes.position.needsUpdate = true;
    particles.rotation.y += 0.0001; // Global slow rotation

    // Update Line segments (random connections)
    const linePos = lines.geometry.attributes.position.array;
    for (let i = 0; i < 80; i++) {
        const p1 = Math.floor(Math.random() * 800);
        const p2 = Math.floor(Math.random() * 800);
        
        linePos[i * 6] = positions[p1 * 3];
        linePos[i * 6 + 1] = positions[p1 * 3 + 1];
        linePos[i * 6 + 2] = positions[p1 * 3 + 2];
        
        linePos[i * 6 + 3] = positions[p2 * 3];
        linePos[i * 6 + 4] = positions[p2 * 3 + 1];
        linePos[i * 6 + 5] = positions[p2 * 3 + 2];
    }
    lines.geometry.attributes.position.needsUpdate = true;

    // Octahedra rotation
    octahedra.forEach((o, index) => {
        o.rotation.x += 0.005;
        o.rotation.y += 0.003;
    });

    // Torus rotation and lateral drift
    if (torus) {
        torus.rotation.x += 0.01;
        torus.rotation.y += 0.01;
        torus.position.x = Math.sin(time) * 2;
    }

    // Camera Lerp Parallax
    camera.position.x += (mouseX * 5 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 5 - camera.position.y + scrollY * -0.01) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}

// --- UTILS & HELPERS ---
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = (event.clientY / window.innerHeight) * 2 - 1;
}

function onScroll() {
    scrollY = window.scrollY;
}

// Scroll Reveal
function initRevealObserver() {
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// Custom Cursor
function initCustomCursor() {
    const dot = document.querySelector('#cursor-dot');
    const ring = document.querySelector('#cursor-ring');
    
    let curX = 0, curY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
        curX = e.clientX;
        curY = e.clientY;
    });

    function updateCursor() {
        // Direct follow for dot
        dot.style.left = `${curX}px`;
        dot.style.top = `${curY}px`;

        // Lagging follow for ring
        ringX += (curX - ringX) * 0.15;
        ringY += (curY - ringY) * 0.15;
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;

        requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Hover scaling
    const links = document.querySelectorAll('a, .btn, .skill-card, .project-card, .contact-row');
    links.forEach(link => {
        link.addEventListener('mouseenter', () => {
            ring.style.width = '60px';
            ring.style.height = '60px';
            ring.style.background = 'rgba(0, 245, 212, 0.1)';
        });
        link.addEventListener('mouseleave', () => {
            ring.style.width = '30px';
            ring.style.height = '30px';
            ring.style.background = 'transparent';
        });
    });
}

// Initialize on Load
window.onload = init;
