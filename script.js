document.addEventListener('DOMContentLoaded', () => {
    let scene, camera, renderer, hearts = [];
    const canvasContainer = document.getElementById('canvas-container');

    function initThreeJS() {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 30;

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        canvasContainer.appendChild(renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambientLight);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.8);
        directionalLight.position.set(5, 10, 7);
        scene.add(directionalLight);

        const heartShape = new THREE.Shape();
        heartShape.moveTo(25, 25); 
        heartShape.bezierCurveTo(25, 25, 20, 0, 0, 0); 
        heartShape.bezierCurveTo(-30, 0, -30, 35, -30, 35); 
        heartShape.bezierCurveTo(-30, 55, -10, 77, 25, 95); 
        heartShape.bezierCurveTo(60, 77, 80, 55, 80, 35); 
        heartShape.bezierCurveTo(80, 35, 80, 0, 50, 0); 
        heartShape.bezierCurveTo(35, 0, 25, 25, 25, 25);
        
        const extrudeSettings = { depth: 8, bevelEnabled: true, bevelSegments: 2, steps: 2, bevelSize: 1, bevelThickness: 1 };
        const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
        const colors = [0xff6e8e, 0xff3879, 0xfc94af, 0xffc0cb, 0xe82979, 0xd06eff, 0xffa0c7];

        for (let i = 0; i < 30; i++) {
            const material = new THREE.MeshPhongMaterial({ color: colors[Math.floor(Math.random() * colors.length)], emissive: 0x181818, shininess: 120, specular: 0xffffff, transparent: true, opacity: 0.85 });
            const heart = new THREE.Mesh(geometry, material);
            const scale = (Math.random() * 0.06) + 0.03;
            heart.scale.set(scale, scale, scale);
            heart.position.set((Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 30);
            heart.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            heart.userData = { originalY: heart.position.y, rotationSpeedX: (Math.random() - 0.5) * 0.02, rotationSpeedY: (Math.random() - 0.5) * 0.02, floatDistance: Math.random() * 3 + 1.5 };
            hearts.push(heart);
            scene.add(heart);

            gsap.from(heart.position, { y: heart.position.y - 40, duration: 2.5, ease: "power3.out", delay: Math.random() * 1 });
            gsap.from(heart.scale, { x: 0, y: 0, z: 0, duration: 2, ease: "back.out(2)", delay: Math.random() * 1.2 });
        }
        animate();
    }

    function animate() {
        requestAnimationFrame(animate);
        const time = Date.now() * 0.0007;
        hearts.forEach(heart => {
            heart.rotation.x += heart.userData.rotationSpeedX;
            heart.rotation.y += heart.userData.rotationSpeedY;
            heart.position.y = heart.userData.originalY + Math.sin(time + heart.position.x * 0.15) * heart.userData.floatDistance;
        });
        renderer.render(scene, camera);
    }

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }, false);

    const totalSteps = 5;
    let currentStep = 1;
    const progressBar = document.getElementById('progress-bar');
    const steps = document.querySelectorAll('.step');
    const confettiBtn = document.getElementById('confetti-btn');
    const finalWishText = document.getElementById('final-wish');

    function updateProgressBar() {
        const progress = ((currentStep - 1) / (totalSteps - 1)) * 100;
        gsap.to(progressBar, { width: `${progress}%`, duration: 0.7, ease: 'power3.out' });
    }

    function showStep(stepNumber) {
        steps.forEach(step => step.classList.remove('active'));
        const nextStep = document.getElementById(`step${stepNumber}`);
        if (nextStep) {
            nextStep.classList.add('active');
            gsap.fromTo(nextStep.querySelectorAll('.anim-child'),
                { opacity: 0, y: 40, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out', stagger: 0.2, delay: 0.5 }
            );
        }
        updateProgressBar();
    }

    function createNavListener(buttonId, action) { document.getElementById(buttonId).addEventListener('click', action); }
    createNavListener('start-btn', () => { currentStep++; showStep(currentStep); });
    createNavListener('next-btn-2', () => { currentStep++; showStep(currentStep); });
    createNavListener('next-btn-3', () => { currentStep++; showStep(currentStep); });
    createNavListener('next-btn-4', () => { currentStep++; showStep(currentStep); });

    confettiBtn.addEventListener('click', () => {
        confettiBtn.style.pointerEvents = 'none';
        gsap.to(confettiBtn, { opacity: 0, duration: 0.6 });
        gsap.to(finalWishText, { opacity: 1, y: 0, duration: 1.5, ease: 'elastic.out(1, 0.6)', delay: 0.4 });

        const duration = 6 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 35, spread: 360, ticks: 70, zIndex: 100 };
        const confettiColors = ['#ff3879', '#ff74a4', '#ffc0cb', '#f0e1f7', '#ffffff'];

        function randomInRange(min, max) { return Math.random() * (max - min) + min; }

        const interval = setInterval(() => {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);

            const particleCount = 60 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: confettiColors }));
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: confettiColors }));
        }, 200);

        setTimeout(() => {
            confetti({ particleCount: 25, origin: { y: 0.7 }, emojis: ['❤️', '💖', '✨', '💕', '💜'], scalar: 4 });
        }, 600);

        hearts.forEach(heart => {
            gsap.to(heart.position, { x: (Math.random() - 0.5) * 100, y: heart.position.y + 80 + Math.random() * 30, z: (Math.random() - 0.5) * 50, duration: 6, ease: "power4.out" });
            gsap.to(heart.rotation, { x: Math.random() * Math.PI * 8, y: Math.random() * Math.PI * 8, z: Math.random() * Math.PI * 8, duration: 7, ease: "power4.out" });
            gsap.to(heart.material, { opacity: 0, duration: 5, delay: 1, ease: "power3.in" });
        });
    });

    initThreeJS();
    updateProgressBar();
    showStep(1);
});