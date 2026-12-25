import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import gsap from "gsap";
import { GoogleOAuthProvider } from "@react-oauth/google";
import PageBoundary from "@/common/components/PageBoundary";
import WasfaLogo from "@/common/components/WasfaLogo";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMediaQuery from "@/common/hooks/useMediaQuery";
import { AuthSceneContext, SceneControls, SceneState } from "../context/AuthSceneContext";
import type { AuthSceneHandle } from "../components/scene/AuthScene";

// three.js only ships on auth routes.
const AuthScene = lazy(() => import("../components/scene/AuthScene"));

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const INITIAL_SCENE: SceneState = { filled: 0, caption: "Cook with what you already have." };


export default function AuthLayout() {
    const reduced = useReducedMotion();
    // Phones and tablets get the form only — and never download three.js.
    const showStage = useMediaQuery("(min-width: 1024px)");
    const [scene, setScene] = useState<SceneState>(INITIAL_SCENE);
    const sceneRef = useRef<AuthSceneHandle>(null);
    const captionRef = useRef<HTMLSpanElement>(null);

    const controls = useMemo<SceneControls>(() => ({
        setScene,
        shake: () => sceneRef.current?.shake(),
        hop: () => sceneRef.current?.hop(),
    }), []);

    useLayoutEffect(() => {
        if (!captionRef.current || reduced || !showStage) return;
        const tween = gsap.fromTo(
            captionRef.current,
            { autoAlpha: 0, y: 10 },
            { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, ease: "power3.out" },
        );
        return () => { tween.kill(); };
    }, [scene.caption, reduced, showStage]);

    return (
        <AuthSceneContext.Provider value={controls}>
            <div className="flex min-h-screen flex-col bg-canvas font-body text-ink">
                <div className="grid flex-1 grid-cols-1 lg:grid-cols-2">
                    <div className="flex flex-col px-[clamp(24px,5vw,72px)] py-5">
                        <Link to="/" aria-label="Wasfa home" className="self-start rounded-sm focus-visible:shadow-focus focus-visible:outline-none">
                            <WasfaLogo />
                        </Link>

                        <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-[clamp(12px,2.5vh,48px)]">
                            {/* Google's script only loads on the auth pages, and only when a client ID is set. */}
                            {GOOGLE_CLIENT_ID ? (
                                <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID} locale="en">
                                    <PageBoundary>
                                        <Outlet />
                                    </PageBoundary>
                                </GoogleOAuthProvider>
                            ) : (
                                <PageBoundary>
                                    <Outlet />
                                </PageBoundary>
                            )}
                        </main>

                        <footer className="flex flex-wrap gap-[18px] text-xs text-ink-subtle">
                            <span>© {new Date().getFullYear()} Wasfa</span>
                            <span>Privacy</span>
                            <span>Terms</span>
                            <a className="text-inherit no-underline hover:text-ink" href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL}`}>Help</a>
                        </footer>
                    </div>

                    {showStage && (
                        <div className="flex p-3.5" aria-hidden="true">
                            <div className="relative min-h-[360px] flex-1 overflow-hidden rounded-card bg-surface-muted">
                                <Suspense fallback={null}>
                                    <AuthScene ref={sceneRef} state={scene} reducedMotion={reduced} />
                                </Suspense>
                                <div className="pointer-events-none absolute bottom-7 left-8 right-8 flex flex-col gap-1.5">
                                    <span ref={captionRef} className="max-w-[420px] font-display text-caption-lg text-ink">
                                        {scene.caption}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthSceneContext.Provider>
    );
}
