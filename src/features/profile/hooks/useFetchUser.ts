import { useQuery } from "@tanstack/react-query"
import { fetchUser as fetchUserService } from "../services"
import { Recipe, Review } from "@/common/types/Recipe";

type SubscriptionType = {
    _id: string;
    user: string ;
    stripeSubscriptionId: string;
    stripePriceId: string;
    status: string;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
    cancelAtPeriodEnd?: boolean;
}

export type NoteRecipe = { id?: string; _id?: string; name: string } | string | null;

export type ProfileNote = Omit<Review, "recipe"> & { recipe: NoteRecipe };

export interface QueryResponse {
    id: string;
    username: string;
    email: string;
    isBanned: boolean;
    subscription: SubscriptionType;
    favoriteRecipes: Recipe[];
    comments: ProfileNote[];
    createdAt: string;
}

export const useFetchUser = (userId: string) => {
    const { data:user , isPending , isError , refetch } = useQuery<QueryResponse>({
        queryFn: () => fetchUserService(userId),
        queryKey: ['user' , userId],
        enabled: !!userId,
    })
    return { user , isPending , isError , refetch }
}
