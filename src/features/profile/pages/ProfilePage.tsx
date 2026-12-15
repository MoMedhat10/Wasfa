import { useRef } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { JwtPayload } from "@/common/types/Jwt";
import { getUserPlan } from "@/features/admin/users/utils";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import { useFetchUser } from "../hooks/useFetchUser";
import { planFromPrice } from "@/features/plans/utils";
import useRemoveFavorite from "../hooks/useRemoveFavorite";
import useProfileMotion from "../hooks/useProfileMotion";
import { NOTES_PREVIEW_COUNT, RECIPES_PREVIEW_COUNT } from "../constants";
import LibraryCard from "../components/LibraryCard";
import PlanPanel from "../components/PlanPanel";
import RecipeBox from "../components/RecipeBox";
import ProfileNotes from "../components/ProfileNotes";
import UndoToast from "../components/UndoToast";
import { CONTAINER, KraftBoard, TableclothBand, pageBackground } from "../components/Backdrops";
import ProfilePageSkeleton from "./ProfilePageSkeleton";

export default function ProfilePage() {
    useDocumentMeta({ title: "Your profile" });
    const { accessToken } = useAuthStore();
    const { _id: userId } = jwtDecode<JwtPayload>(accessToken!);
    const { user, isPending } = useFetchUser(userId);
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const { hidden, pending, remove, undo } = useRemoveFavorite(userId);

    useMagnet(reduced);
    useProfileMotion(rootRef, !!user, reduced);

    if (isPending || !user) return <ProfilePageSkeleton />;

    // What the user can use right now; a declined card pauses paid features, so this reads FREE
    // then, as it does on /favorites, in the nav and on recipe pages.
    const plan = getUserPlan(user);
    // The plan they're paying for, shown on the card and panel so they can see what to fix.
    const pastDue = user.subscription?.status === "past_due";
    const heldPlan = (pastDue && planFromPrice(user.subscription?.stripePriceId)) || plan;
    const canSave = plan !== "FREE";
    // Favourites are stored oldest first; hide any removed while their Undo is open.
    const saved = user.favoriteRecipes.filter((r) => !hidden.includes(r.id));
    const recent = saved.slice(-RECIPES_PREVIEW_COUNT).reverse();
    const notes = user.comments ?? [];
    const avgGiven = notes.length ? notes.reduce((a, n) => a + (Number(n.rating) || 0), 0) / notes.length : null;

    return (
        <main ref={rootRef} className="relative" style={pageBackground}>
            <TableclothBand label="Your account">
                <div className="flex flex-wrap items-stretch gap-[clamp(28px,3.6vw,48px)]">
                    <LibraryCard
                        name={user.username}
                        email={user.email}
                        joinedAt={user.createdAt}
                        plan={heldPlan}
                        noteCount={notes.length}
                        savedCount={canSave ? saved.length : 0}
                        avgGiven={avgGiven}
                    />
                    <PlanPanel
                        plan={heldPlan}
                        periodEnd={user.subscription?.currentPeriodEnd}
                        cancelAtPeriodEnd={user.subscription?.cancelAtPeriodEnd}
                        pastDue={pastDue}
                    />
                </div>
            </TableclothBand>

            <div className={CONTAINER}>
                <RecipeBox plan={plan} recipes={recent} savedCount={saved.length} reduced={reduced} onRemove={remove} />
            </div>

            <KraftBoard>
                <ProfileNotes notes={notes.slice(0, NOTES_PREVIEW_COUNT)} reduced={reduced} />
            </KraftBoard>

            <UndoToast name={pending?.name ?? null} onUndo={undo} />
        </main>
    );
}
