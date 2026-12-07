import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { createBowlScene, type BowlScene } from "@/common/three/bowlScene";
import type { SceneState } from "../../context/AuthSceneContext";

export interface AuthSceneHandle {
    shake: () => void;
    hop: () => void;
}

interface AuthSceneProps {
    state: SceneState;
    reducedMotion: boolean;
}

/**
 * The terracotta bowl on the right of every auth screen. Ingredients drop in
 * as the user's input becomes valid, simmer while waiting, and the bowl tips
 * over for suspended accounts.
 */
const AuthScene = forwardRef<AuthSceneHandle, AuthSceneProps>(function AuthScene({ state, reducedMotion }, ref) {
    const hostRef = useRef<HTMLDivElement>(null);
    const apiRef = useRef<BowlScene | null>(null);
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    useEffect(() => {
        if (!hostRef.current) return;
        let api: BowlScene;
        try {
            api = createBowlScene(hostRef.current, () => reducedRef.current);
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
