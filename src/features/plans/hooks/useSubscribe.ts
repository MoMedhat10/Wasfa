import { useEffect, useState } from "react";
import { addToast } from "@/common/lib/toast";
import { isAxiosError } from "axios";
import { jwtDecode } from "jwt-decode";
import api from "@/common/api";
import { getUserPlan } from "@/features/admin/users/utils";
import useAuthStore from "@/features/auth/store/auth";
import { useFetchUser } from "@/features/profile/hooks/useFetchUser";
import { JwtPayload } from "@/common/types/Jwt";
import { PlanKey } from "@/features/profile/constants";
import { useBillingPortal } from "./useBillingPortal";
import { pendingCheckout, PendingRecipe } from "../pendingCheckout";

export type PlanTitle = "Free" | "Basic" | "Pro";

/** Subscription states that still hold a plan (mirrors LIVE_STATUSES on the backend). */
export const LIVE_STATUSES = ["active", "trialing", "past_due"];

const priceIdFor = (title: PlanTitle): string | null =>
    title === "Basic"
        ? import.meta.env.VITE_STRIPE_BASIC_PLAN_PRICE_ID
        : title === "Pro"
            ? import.meta.env.VITE_STRIPE_PRO_PLAN_PRICE_ID
            : null;


export function useSubscribe() {
    const { accessToken } = useAuthStore();
    const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;
    const { user, isPending, isError } = useFetchUser(decoded?._id!);
    const [loading, setLoading] = useState<PlanTitle | null>(null);
    const portal = useBillingPortal("plans");

    
    useEffect(() => {
        const onShow = (e: PageTransitionEvent) => {
            if (e.persisted) setLoading(null);
        };
        window.addEventListener("pageshow", onShow);
        return () => window.removeEventListener("pageshow", onShow);
    }, []);

    // Logged-out visitors count as FREE, matching the plans page.
    const plan: PlanKey = getUserPlan(user!);
    const isCurrent = (title: PlanTitle) => title.toUpperCase() === plan;
   
    const hasLiveSubscription = !!user?.subscription && LIVE_STATUSES.includes(user.subscription.status);

    /** `recipe`: the locked recipe that led here, offered back on the success page. */
    const subscribe = async (title: PlanTitle, opts?: { recipe?: PendingRecipe }) => {
        if (!accessToken) {
            addToast({
                title: "Please login first",
                description: "Please login first to access this feature",
                color: "danger",
            });
            return;
        }

        const priceId = priceIdFor(title);
        if (!priceId) return;

        if (hasLiveSubscription) {
            setLoading(title);
            // On success the page is navigating away; keep the busy label until it does.
            if (!(await portal.open(title.toUpperCase() as PlanKey))) setLoading(null);
            return;
        }

        try {
            setLoading(title);
            const response = await api.post("/payments/checkout-session", { priceId });
            pendingCheckout.save({ plan: title.toUpperCase() as PlanKey, fromPlan: plan, recipe: opts?.recipe });
            // Stay busy until the browser has left for Stripe, so a second click can't open another checkout.
            window.location.href = response.data.url;
        } catch (error: unknown) {
            setLoading(null);
            console.log(error);
            if (isAxiosError(error)) {
                addToast({
                    title: "Error",
                    description: error.response?.data?.message || "Something went wrong",
                    color: "danger",
                });
            }
        }
    };

    /** Signed in, but the user (and so their plan) hasn't loaded yet. */
    const userLoading = !!accessToken && isPending && !isError;

    return { subscribe, loading, isCurrent, isLoggedIn: !!accessToken, plan, user, userLoading, hasLiveSubscription };
}
