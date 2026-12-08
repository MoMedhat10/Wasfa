import { useRef } from "react";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { JwtPayload } from "@/common/types/Jwt";
import { getUserPlan } from "@/features/admin/users/utils";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import { useFetchUser } from "../hooks/useFetchUser";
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
    const { accessToken } = useAuthStore();
    const { _id: userId } = jwtDecode<JwtPayload>(accessToken!);
    const { user, isPending } = useFetchUser(userId);
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const { hidden, pending, remove, undo } = useRemoveFavorite(userId);

    useMagnet(reduced);
    useProfileMotion(rootRef, !!user, reduced);

    if (isPending || !user) return <ProfilePageSkeleton />;

    const plan = getUserPlan(user);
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
                        plan={plan}
                        noteCount={notes.length}
                        savedCount={canSave ? saved.length : 0}
                        avgGiven={avgGiven}
                    />
                    <PlanPanel
                        plan={plan}
                        periodEnd={user.subscription?.currentPeriodEnd}
                        cancelAtPeriodEnd={user.subscription?.cancelAtPeriodEnd}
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
