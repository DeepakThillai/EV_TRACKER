import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import gsap from "gsap";

let isSpinning = false;
let carSpinTween = null;

const baseCarRotationY = THREE.MathUtils.degToRad(-35);
const signupCarRotationY = THREE.MathUtils.degToRad(35);
let activeCarRotationY = baseCarRotationY;

const authMode = document.body;
const container = document.getElementById("scene-container");

// =====================================
// SCENE
// =====================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

// =====================================
// CAMERA
// =====================================

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(0, 2.5, 12);

// =====================================
// RENDERER
// =====================================

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// =====================================
// LIGHTS
// =====================================

const ambient = new THREE.AmbientLight(0xffffff, 2);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffffff, 8);
keyLight.position.set(10, 10, 10);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xffffff, 3);
fillLight.position.set(-10, 5, -10);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 2);
rimLight.position.set(0, 10, -15);
scene.add(rimLight);

// =====================================
// FLOOR
// =====================================

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.85, metalness: 0.15 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -2;
scene.add(floor);

// =====================================
// UI ELEMENTS
// =====================================

const loginCard = document.getElementById("loginCard");
const signupCard = document.getElementById("signupCard");
const wind = document.getElementById("wind");
const showSignup = document.getElementById("showSignup");
const showLogin = document.getElementById("showLogin");

// =====================================
// CAR
// =====================================

let car;
const loader = new GLTFLoader();

loader.load(
    "/assets/car.glb",
    (gltf) => {
        car = gltf.scene;

        const box = new THREE.Box3().setFromObject(car);
        const center = box.getCenter(new THREE.Vector3());
        car.position.sub(center);
        car.scale.set(1.8, 1.8, 1.8);
        car.position.y += 0.8;
        car.rotation.y = THREE.MathUtils.degToRad(-35);

        scene.add(car);

        // Page load animation
        gsap.from(loginCard, { x: 500, opacity: 0, duration: 1.4, ease: "power4.out" });
        gsap.from(car.position, { y: -2, duration: 1.5, ease: "power4.out" });
    },
    undefined,
    (error) => console.error(error)
);

// =====================================
// MOUSE
// =====================================

let mouseX = 0;
let mouseY = 0;

window.addEventListener("mousemove", (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// =====================================
// HELPERS
// =====================================

let targetCameraX = 0;

function playWind() {
    wind.classList.add("wind-active");
    gsap.fromTo(wind, { opacity: 0 }, { opacity: 1, duration: 0.08, repeat: 8, yoyo: true });
    setTimeout(() => wind.classList.remove("wind-active"), 1200);
}

function spinCar(targetY) {
    if (!car || isSpinning) return;
    isSpinning = true;
    if (carSpinTween) carSpinTween.kill();

    carSpinTween = gsap.to(car.rotation, {
        y: targetY,
        duration: 1.2,
        ease: "power2.inOut",
        onComplete: () => {
            car.rotation.y = activeCarRotationY;
            carSpinTween = null;
            isSpinning = false;
        },
    });
}

function showSignupView() {
    authMode.classList.add("signup-active");
    loginCard.style.pointerEvents = "none";
    signupCard.style.pointerEvents = "auto";
}

function showLoginView() {
    authMode.classList.remove("signup-active");
    loginCard.style.pointerEvents = "auto";
    signupCard.style.pointerEvents = "none";
}

// =====================================
// LOGIN -> SIGNUP
// =====================================

showSignup.addEventListener("click", () => {
    playWind();
    activeCarRotationY = signupCarRotationY;
    spinCar(activeCarRotationY);
    targetCameraX = -5;
    showSignupView();
});

// =====================================
// SIGNUP -> LOGIN
// =====================================

showLogin.addEventListener("click", () => {
    playWind();
    activeCarRotationY = baseCarRotationY;
    spinCar(activeCarRotationY);
    targetCameraX = 0;
    showLoginView();
});

// =====================================
// ANIMATION LOOP
// =====================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    if (car) {
        car.position.y = 0.8 + Math.sin(elapsed * 1.2) * 0.04;

        if (!isSpinning) {
            const targetY = activeCarRotationY + mouseX * 0.15;
            car.rotation.y += (targetY - car.rotation.y) * 0.05;
        }

        car.rotation.x += (mouseY * 0.03 - car.rotation.x) * 0.05;
    }

    camera.position.x += (targetCameraX + mouseX * 0.8 - camera.position.x) * 0.03;
    camera.position.y += (2.5 + mouseY * 0.15 - camera.position.y) * 0.03;
    camera.lookAt(0, 0.8, 0);

    renderer.render(scene, camera);
}

animate();

// =====================================
// RESIZE
// =====================================

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// =====================================
// AUTHENTICATION
// =====================================

const API_BASE = "http://localhost:5000/api";

const loginSignInBtn = document.querySelector(".login-card .login-btn");
const signupCreateBtn = document.querySelector(".signup-card .login-btn");

// Login Handler
if (loginSignInBtn) {
    loginSignInBtn.addEventListener("click", async (e) => {
        e.preventDefault();

        const inputs = document.querySelectorAll(".login-card input");
        const email = inputs[0].value;
        const password = inputs[1].value;

        if (!email || !password) {
            alert("Please fill in all fields");
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (data.success) {
                localStorage.setItem("user", JSON.stringify(data.user));
                localStorage.setItem("userId", data.user.id);
                setTimeout(() => (window.location.href = "/dashboard.html"), 500);
            } else {
                alert(data.error || "Login failed");
            }
        } catch (error) {
            console.error("Login error:", error);
            alert("Connection error. Make sure the server is running on http://localhost:5000");
        }
    });
}

// Signup Handler
if (signupCreateBtn) {
    signupCreateBtn.addEventListener("click", async (e) => {
        e.preventDefault();

        const inputs = document.querySelectorAll(".signup-card input");
        const fullName = inputs[0].value;
        const email = inputs[1].value;
        const password = inputs[2].value;
        const confirmPassword = inputs[3].value;

        if (!fullName || !email || !password || !confirmPassword) {
            alert("Please fill in all fields");
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fullName, email, password, confirmPassword }),
            });

            const data = await response.json();

            if (data.success) {
                localStorage.setItem("user", JSON.stringify(data.user));
                localStorage.setItem("userId", data.user.id);
                setTimeout(() => (window.location.href = "/dashboard.html"), 500);
            } else {
                alert(data.error || "Signup failed");
            }
        } catch (error) {
            console.error("Signup error:", error);
            alert("Connection error. Make sure the server is running on http://localhost:5000");
        }
    });
}
