import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import type { SceneState } from "../../context/AuthSceneContext";

export interface AuthSceneHandle {
    shake: () => void;
    hop: () => void;
}

interface AuthSceneProps {
    state: SceneState;
    reducedMotion: boolean;
}

interface SceneApi {
    sync: (state: SceneState) => void;
    shake: () => void;
    hop: () => void;
    dispose: () => void;
}

// Ingredient colours: mustard, sage, ink, cream, amber.
const BALL_COLORS = [0xdca24a, 0x6b8a5e, 0x322a25, 0xf1e3c8, 0xc27f2e];
// Where each ball rests inside the bowl.
const REST: [number, number, number][] = [
    [-0.6, -0.36, 0.15],
    [0.6, -0.36, 0.12],
    [0, -0.28, -0.3],
    [-0.26, -0.06, 0.38],
    [0.34, -0.02, 0.32],
];
const DEFAULT_ORDER = [0, 2, 1, 3, 4];
const BOWL_COLOR = 0xa65a3c;
const BOWL_BANNED_COLOR = 0x9a918a;

function createScene(host: HTMLDivElement, isReduced: () => boolean): SceneApi {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0";
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 2.5, 7.2);
    camera.lookAt(0, 0.35, 0);

    scene.add(new THREE.HemisphereLight(0xfff6ea, 0x8a6a55, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.7);
    key.position.set(3, 5, 4);
    scene.add(key);

    const root = new THREE.Group();
    root.position.y = 0.55;
    scene.add(root);

    // Bowl: a lathe of a quarter-ellipse with wall thickness.
    const R = 1.5, D = 1.0, T = 0.09;
    const profile: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI / 2;
        profile.push(new THREE.Vector2(Math.sin(a) * R, -Math.cos(a) * D));
    }
    for (let i = 24; i >= 0; i--) {
        const a = (i / 24) * Math.PI / 2;
        profile.push(new THREE.Vector2(Math.max(0.001, Math.sin(a) * (R - T)), -Math.cos(a) * (D - T)));
    }
    const bowlMat = new THREE.MeshStandardMaterial({ color: BOWL_COLOR, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide });
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), bowlMat);
    // Pivot at the bowl's base so it rocks/tips like a real bowl.
    const pivot = new THREE.Group();
    pivot.position.y = -1;
    bowl.position.y = 1;
    pivot.add(bowl);
    root.add(pivot);

    const shadow = new THREE.Mesh(
        new THREE.CircleGeometry(1.3, 48),
        new THREE.MeshBasicMaterial({ color: 0x322a25, transparent: true, opacity: 0.12 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.01;
    root.add(shadow);

    const balls = BALL_COLORS.map((color, i) => {
        const m = new THREE.Mesh(
            new THREE.SphereGeometry(0.32, 40, 28),
            new THREE.MeshStandardMaterial({ color, roughness: 0.4 }),
        );
        m.position.set(REST[i][0], 6, REST[i][2]);
        m.visible = false;
        root.add(m);
        return m;
    });

    const inBowl = [false, false, false, false, false];
    let simmer = 0;
    let banned = false;
    let celebrating = false;
    let celebrateTimer: ReturnType<typeof setTimeout> | undefined;
    let mx = 0, my = 0, t = 0, raf = 0;

    const onPointerMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        if (!r.width || !r.height) return;
        mx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
        my = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    };
    window.addEventListener("pointermove", onPointerMove);

    const resize = () => {
        const w = host.clientWidth, h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = w / h < 0.9 ? 40 : 30;
        camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const loop = () => {
        t += 0.016;
        const k = isReduced() ? 0 : 1;
        root.rotation.y += (mx * 0.8 * k - root.rotation.y) * 0.06;
        root.rotation.x += (my * 0.2 * k - root.rotation.x) * 0.06;
        if (simmer && k) {
            balls.forEach((b, i) => {
                if (inBowl[i] && !gsap.isTweening(b.position)) {
                    const fast = simmer > 1;
                    b.position.y = REST[i][1] + Math.abs(Math.sin(t * (fast ? 7 : 2.4) + i * 1.3)) * (fast ? 0.45 : 0.06);
                }
            });
        }
        renderer.render(scene, camera);
        raf = requestAnimationFrame(loop);
    };
    loop();
    gsap.to(renderer.domElement, { opacity: 1, duration: isReduced() ? 0 : 0.6, ease: "power2.out" });

    const rock = (x: number, delay = 0) => {
        if (isReduced() || banned) return;
        gsap.to(pivot.rotation, { z: -x * 0.12, duration: 0.12, delay, ease: "power1.out" });
        gsap.to(pivot.rotation, { z: 0, duration: 0.8, delay: delay + 0.12, ease: "elastic.out(1,0.3)" });
    };

    const drop = (i: number, delay = 0) => {
        const b = balls[i];
        inBowl[i] = true;
        gsap.killTweensOf(b.position);
        if (isReduced()) {
            b.position.set(REST[i][0], REST[i][1], REST[i][2]);
            b.visible = true;
            return;
        }
        gsap.fromTo(
            b.position,
            { x: REST[i][0], y: 4.5, z: REST[i][2] },
            { y: REST[i][1], duration: 0.9, delay, ease: "bounce.out", onStart: () => { b.visible = true; } },
        );
        rock(REST[i][0], delay + 0.33);
    };

    const lift = (i: number) => {
        const b = balls[i];
        inBowl[i] = false;
        gsap.killTweensOf(b.position);
        if (isReduced()) {
            b.visible = false;
            return;
        }
        gsap.to(b.position, {
            y: 5, duration: 0.45, ease: "power2.in",
            onComplete: () => { if (!inBowl[i]) b.visible = false; },
        });
    };

    const fill = (n: number, order: number[]) => {
        let d = 0;
        order.forEach((i, k) => {
            if (k < n && !inBowl[i]) { drop(i, d); d += 0.18; }
            if (k >= n && inBowl[i]) lift(i);
        });
    };

    const tip = (on: boolean) => {
        const duration = isReduced() ? 0 : 0.9;
        gsap.to(pivot.rotation, { z: on ? 0.42 : 0, duration, ease: on ? "back.out(1.4)" : "power3.out" });
        const c = new THREE.Color(on ? BOWL_BANNED_COLOR : BOWL_COLOR);
        gsap.to(bowlMat.color, { r: c.r, g: c.g, b: c.b, duration: isReduced() ? 0 : 0.8 });
    };

    const shake = () => {
        if (isReduced()) return;
        gsap.fromTo(pivot.rotation, { z: banned ? 0.42 : 0 }, {
            keyframes: { z: [0.12, -0.12, 0.08, -0.08, 0.03, 0].map((z) => z + (banned ? 0.42 : 0)) },
            duration: 0.5,
        });
        balls.forEach((b, i) => {
            if (inBowl[i]) gsap.fromTo(b.position, { y: REST[i][1] }, { y: REST[i][1] + 0.5, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
        });
    };

    const hop = () => {
        if (isReduced()) return;
        balls.forEach((b, i) => {
            if (inBowl[i]) gsap.to(b.position, { y: REST[i][1] + 0.9, duration: 0.3, delay: i * 0.06, yoyo: true, repeat: 1, ease: "power2.out" });
        });
    };

    const sync = (state: SceneState) => {
        simmer = state.simmer ?? 0;
        fill(Math.max(0, Math.min(5, state.filled)), state.order ?? DEFAULT_ORDER);
        const nextBanned = !!state.banned;
        if (nextBanned !== banned) {
            banned = nextBanned;
            tip(banned);
        }
        const nextCelebrate = !!state.celebrate;
        if (nextCelebrate && !celebrating) {
            clearTimeout(celebrateTimer);
            celebrateTimer = setTimeout(hop, 900);
        }
        celebrating = nextCelebrate;
    };

    const dispose = () => {
        cancelAnimationFrame(raf);
        clearTimeout(celebrateTimer);
        ro.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        gsap.killTweensOf([pivot.rotation, bowlMat.color, renderer.domElement, ...balls.map((b) => b.position)]);
        scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
                obj.geometry.dispose();
                (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
            }
        });
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
    };

    return { sync, shake, hop, dispose };
}

/**
 * The terracotta bowl on the right of every auth screen. Ingredients drop in
 * as the user's input becomes valid, simmer while waiting, and the bowl tips
 * over for suspended accounts.
 */
const AuthScene = forwardRef<AuthSceneHandle, AuthSceneProps>(function AuthScene({ state, reducedMotion }, ref) {
    const hostRef = useRef<HTMLDivElement>(null);
    const apiRef = useRef<SceneApi | null>(null);
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    useEffect(() => {
        if (!hostRef.current) return;
        let api: SceneApi;
        try {
            api = createScene(hostRef.current, () => reducedRef.current);
        } catch (err) {
            // No WebGL (old device, disabled GPU): the stage simply stays a plain card.
            console.warn("Auth scene unavailable:", err);
            return;
        }
        apiRef.current = api;
        return () => {
            api.dispose();
            apiRef.current = null;
        };
    }, []);

    useEffect(() => {
        apiRef.current?.sync(state);
    }, [state]);

    useImperativeHandle(ref, () => ({
        shake: () => apiRef.current?.shake(),
        hop: () => apiRef.current?.hop(),
    }), []);

    return <div ref={hostRef} className="absolute inset-0" />;
});

export default AuthScene;
