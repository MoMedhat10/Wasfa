import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { useFetchUser } from "@/features/profile/hooks/useFetchUser";
import { getUserPlan } from "@/features/admin/users/utils";
import { JwtPayload } from "@/common/types/Jwt";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import { useRecipe } from "../hooks/useRecipe";
import { useToggleFavorite } from "../hooks/useToggleFavorite";
import useRecipeProgress from "../hooks/useRecipeProgress";
import useServings from "../hooks/useServings";
import useRecipeMotion, { bump } from "../hooks/useRecipeMotion";
import RecipeCard from "../components/recipeCard/RecipeCard";
import NotesRail from "../components/notesRail/NotesRail";
import RecipePageSkeleton from "./RecipePageSkeleton";
import RecipeError from "./RecipeError";
import { upgradePath } from "@/features/plans/upgradePath";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { ogImage } from "@/common/utils/ogImage";
import { recipeJsonLd } from "../utils/recipeJsonLd";
import ShareButton from "../components/shareButton/ShareButton";

interface SaveButtonProps {
    recipeId: string;
    userId: string;
    isFavorite: boolean;
    reduced: boolean;
}

export default function RecipePage() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { recipe, isLoading, error, refetch } = useRecipe(id!);
    const { accessToken } = useAuthStore();
    const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;
    const { user, isPending: userPending } = useFetchUser(decoded?._id!);
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);

    const progress = useRecipeProgress(id, recipe?.ingredients.length ?? 0, recipe?.instructions.length ?? 0);
    const servings = useServings(recipe?.servings);
    useMagnet(reduced);
    useRecipeMotion(rootRef, !!recipe, reduced);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [])

    // The API sends a locked preview of a premium recipe the viewer can't open. The client-side
    // check is a backstop for a full recipe that still reaches someone without an active plan.
    const notMember = !!recipe?.premium && !decoded?.isAdmin && user?.subscription?.status !== "active";
    const locked = !!recipe?.locked || notMember;

    // Canonical without ?serves: every scaled copy of a recipe is the same page.
    const path = recipe ? `/recipe/${recipe.id}` : undefined;
    useDocumentMeta({
        title: recipe?.name,
        description: recipe?.description,
        image: recipe?.image?.url ? ogImage(recipe.image.url) : undefined,
        path,
        jsonLd: recipe && path && !locked ? recipeJsonLd(recipe, `${window.location.origin}${path}`) : undefined,
    });

    useEffect(() => {
        if (!recipe) return;
        // A signed-in user may be a subscriber whose account just hasn't loaded yet.
        if (recipe.locked || (notMember && !(accessToken && userPending))) {
            // Replace, so Back from the gate doesn't land here and bounce straight back.
            navigate(upgradePath("recipe", recipe.id), { replace: true });
        }
    }, [recipe, notMember, navigate, accessToken, userPending]);

    if (isLoading) return <RecipePageSkeleton />;
    if (error) return <RecipeError message={error.message} onRetry={refetch} />;
    if (!recipe) return <RecipePageSkeleton />;
    // Don't show a premium recipe until the user is known to be a subscriber (the effect above redirects the rest).
    if (locked) return <RecipePageSkeleton />;

    const canSave = !!accessToken && !decoded?.isAdmin && getUserPlan(user!) !== "FREE";
    const isFavorite = !!user?.favoriteRecipes.some((r) => r.id === id);

    return (
        <main
            ref={rootRef}
            className="mx-auto flex max-w-[1240px] flex-col gap-[clamp(18px,2.4vw,28px)] px-[clamp(16px,4vw,56px)] pb-[clamp(56px,7vw,96px)] pt-[clamp(12px,2vw,24px)]"
        >
            <div className="flex flex-wrap items-center justify-end gap-2 text-sm print:hidden">
                {canSave && <SaveButton recipeId={recipe.id} userId={decoded!._id} isFavorite={isFavorite} reduced={reduced} />}
                <ShareButton title={recipe.name} text={recipe.description} />
                <button
                    type="button"
                    data-magnet=""
                    onClick={() => window.print()}
                    className="cursor-pointer whitespace-nowrap rounded-pill border-[1.5px] border-ink bg-transparent px-4 py-[9px] text-sm text-ink transition-colors hover:bg-ink hover:text-canvas"
                >
                    Print card
                </button>
            </div>

            <div className="flex flex-wrap items-start gap-[clamp(28px,3.6vw,48px)]">
                <RecipeCard
                    recipe={recipe}
                    got={progress.got}
                    done={progress.done}
                    onToggleIngredient={progress.toggleGot}
                    onToggleStep={progress.toggleDone}
                    onResetSteps={progress.resetDone}
                    serves={servings.serves}
                    onServes={servings.setServes}
                    reduced={reduced}
                />
                <NotesRail
                    recipeId={recipe.id}
                    reviews={recipe.comments}
                    userId={decoded?._id}
                    canWrite={!decoded?.isAdmin}
                />
            </div>
        </main>
    );
}



function SaveButton({ recipeId, userId, isFavorite, reduced }: SaveButtonProps) {
    const { toggleFavorite, isPending } = useToggleFavorite(recipeId, userId);
    const [optimistic, setOptimistic] = useState<boolean | null>(null);
    const heartRef = useRef<HTMLSpanElement>(null);
    const saved = optimistic ?? isFavorite;

    useEffect(() => setOptimistic(null), [isFavorite]);

    const toggle = () => {
        setOptimistic(!saved);
        bump(heartRef.current, reduced);
        toggleFavorite(recipeId, { onError: () => setOptimistic(null) });
    };

    return (
        <button
            type="button"
            data-magnet=""
            aria-pressed={saved}
            disabled={isPending}
            onClick={toggle}
            className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-pill border-[1.5px] border-ink px-4 py-[9px] text-sm transition-colors ${saved ? "bg-ink text-canvas" : "bg-transparent text-ink"}`}
        >
            <span ref={heartRef} aria-hidden className="inline-block text-[15px] leading-none">
                {saved ? "♥" : "♡"}
            </span>
            {saved ? "Saved" : "Save"}
        </button>
    );
}
