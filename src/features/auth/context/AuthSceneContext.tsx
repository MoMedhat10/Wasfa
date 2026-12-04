import { createContext, useContext, useEffect } from "react";

/** What the 3D bowl on the right of every auth screen should show. */
export interface SceneState {
    /** How many ingredient balls are in the bowl (0–5). */
    filled: number;
    /** Which balls fill first (indices 0–4). */
    order?: number[];
    /** 0 = still, 1 = gentle simmer, 2 = rolling boil. */
    simmer?: 0 | 1 | 2;
    /** Bowl tips over and greys out. */
    banned?: boolean;
    /** Ingredients do a celebratory hop shortly after this turns on. */
    celebrate?: boolean;
    /** Serif caption under the bowl. */
    caption: string;
}

export interface SceneControls {
    setScene: (state: SceneState) => void;
    /** Rattle the bowl — pair with an invalid submit. */
    shake: () => void;
    /** Make the ingredients jump — pair with a success or a resend. */
    hop: () => void;
}

export const AuthSceneContext = createContext<SceneControls | null>(null);

export function useSceneControls(): SceneControls {
    const ctx = useContext(AuthSceneContext);
    if (!ctx) throw new Error("useSceneControls must be used inside <AuthLayout>");
    return ctx;
}

/**
 * Declaratively sync the bowl with the current screen. Re-applies whenever any
 * field changes, and returns the imperative shake/hop controls.
 */
export function useAuthScene(state: SceneState): SceneControls {
    const controls = useSceneControls();
    const { filled, simmer = 0, banned = false, celebrate = false, caption } = state;
    const order = state.order?.join(",") ?? "";

    useEffect(() => {
        controls.setScene({
            filled,
            simmer,
            banned,
            celebrate,
            caption,
            order: order ? order.split(",").map(Number) : undefined,
        });
    }, [controls, filled, simmer, banned, celebrate, caption, order]);

    return controls;
}
