import { useEffect, useLayoutEffect, useRef, useState } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { JwtPayload } from "@/common/types/Jwt";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import { getUserPlan } from "@/features/admin/users/utils";
import { useFetchUser } from "@/features/profile/hooks/useFetchUser";
import useRemoveFavorite from "@/features/profile/hooks/useRemoveFavorite";
import BoxCard from "@/features/profile/components/BoxCard";
import UndoToast from "@/features/profile/components/UndoToast";
import { PLANS } from "@/features/profile/constants";
import ViewBubble from "@/features/home/components/ViewBubble";
import { LEVELS, SORTS, SortKey, Tab } from "../constants";
import useFavoritesMotion, { reshuffle } from "../hooks/useFavoritesMotion";
import BoxHead from "../components/BoxHead";
import BoxTabs, { PANEL_ID, tabId } from "../components/BoxTabs";
import FullNote from "../components/FullNote";
import SlotTile from "../components/SlotTile";
import FavoritesEmpty from "../components/FavoritesEmpty";
import FavoritesSkeleton from "../components/FavoritesSkeleton";
import FavoritesError from "../components/FavoritesError";
import { upgradePath } from "@/features/plans/upgradePath";

const MAIN =
    "mx-auto flex w-full max-w-[1240px] flex-1 flex-col gap-[clamp(28px,3.4vw,44px)] px-[clamp(16px,4vw,56px)] pb-[clamp(64px,8vw,112px)] pt-[clamp(28px,4vw,56px)]";
const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-[clamp(22px,2.8vw,34px)]";

export default function FavoriteRecipesPage() {
    useDocumentMeta({ title: "Your recipe box" });
    const { accessToken } = useAuthStore();
    const { _id: userId } = jwtDecode<JwtPayload>(accessToken!);
    const { user, isError, isPending, refetch } = useFetchUser(userId);
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const [tab, setTab] = useState<Tab>("All");
    const [sort, setSort] = useState<SortKey>("recent");
    const { hidden, pending, remove, undo } = useRemoveFavorite(userId);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    },[])

    const plan = user ? getUserPlan(user) : null;
    const ready = !!user && plan !== "FREE";

    useMagnet(reduced);
    useFavoritesMotion(rootRef, ready, reduced);

    // Cards drop back into the box after a tab or sort change (not on first render).
    const view = `${tab}|${sort}`;
    const lastView = useRef(view);
    useLayoutEffect(() => {
        if (lastView.current === view) return;
        lastView.current = view;
        reshuffle(rootRef.current, reduced);
    }, [view, reduced]);

    // Free users (and paused, past-due plans, which read as Free) can't keep favourites.
    if (plan === "FREE") return <Navigate to={upgradePath("favorites")} replace />;

    if (isPending || isError || !user || !plan) {
        return (
            <main className={MAIN}>
                <BoxHead />
                {isError ? <FavoritesError onRetry={() => refetch()} /> : <FavoritesSkeleton />}
            </main>
        );
    }

    const { capacity } = PLANS[plan];
    // Stored oldest first; hide any removed while their Undo is open.
    const saved = user.favoriteRecipes
        .map((recipe, order) => ({ recipe, order }))
        .filter(({ recipe }) => !hidden.includes(recipe.id));
    const used = saved.length;
    const full = used >= capacity;
    const free = Math.max(capacity - used, 0);

    const counts = new Map<Tab, number>();
    saved.forEach(({ recipe }) => counts.set(recipe.level, (counts.get(recipe.level) ?? 0) + 1));
    const tabs = [{ label: "All" as Tab, count: used }, ...LEVELS.filter((l) => counts.get(l)).map((l) => ({ label: l, count: counts.get(l)! }))];
    // If the open tab's last card was removed, fall back to All.
    const current = tabs.some((t) => t.label === tab) ? tab : "All";
    const shown = saved.filter(({ recipe }) => current === "All" || recipe.level === current).sort(SORTS[sort]);

    return (
        <main ref={rootRef} className={MAIN}>
            <ViewBubble reduced={reduced} label="Cook" />
            <BoxHead meter={{ plan, used }} />

            {used === 0 ? (
                <FavoritesEmpty plan={plan} />
            ) : (
                <section aria-label="Saved recipes" className="flex flex-col">
                    <BoxTabs tabs={tabs} tab={current} onTab={setTab} sort={sort} onSort={setSort} />
                    <div
                        id={PANEL_ID}
                        role="tabpanel"
                        aria-labelledby={tabId(current)}
                        data-box-frame=""
                        className="flex flex-col gap-[clamp(20px,2.6vw,30px)] rounded-[4px] border-[1.5px] border-ink bg-paper p-[clamp(18px,3vw,36px)] shadow-[6px_6px_0_var(--color-ink)]"
                    >
                        {full && <FullNote basic={plan === "BASIC"} />}
                        <div className={GRID}>
                            {shown.map(({ recipe }) => (
                                <BoxCard key={recipe.id} recipe={recipe} reduced={reduced} onRemove={remove} />
                            ))}
                            {current === "All" && free > 0 && <SlotTile free={free} />}
                        </div>
                    </div>
                </section>
            )}

            <UndoToast name={pending?.name ?? null} onUndo={undo} />
        </main>
    );
}
