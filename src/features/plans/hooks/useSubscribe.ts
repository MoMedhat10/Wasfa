import { useState } from "react";
import { addToast } from "@heroui/react";
import { isAxiosError } from "axios";
import { jwtDecode } from "jwt-decode";
import api from "@/common/api";
import { getUserPlan } from "@/features/admin/users/utils";
import useAuthStore from "@/features/auth/store/auth";
import { useFetchUser } from "@/features/profile/hooks/useFetchUser";
import { JwtPayload } from "@/features/recipe/components/reviewForm/ReviewForm";

export type PlanTitle = "Free" | "Basic" | "Pro";

const priceIdFor = (title: PlanTitle): string | null =>
    title === "Basic"
        ? import.meta.env.VITE_STRIPE_BASIC_PLAN_PRICE_ID
        : title === "Pro"
            ? import.meta.env.VITE_STRIPE_PRO_PLAN_PRICE_ID
            : null;

/** Stripe checkout for a plan, plus which plan the signed-in user is on. */
export function useSubscribe() {
    const { accessToken } = useAuthStore();
    const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;
    const { user } = useFetchUser(decoded?._id!);
    const [loading, setLoading] = useState<PlanTitle | null>(null);

    // Logged-out visitors count as FREE, matching the plans page.
    const isCurrent = (title: PlanTitle) => title.toUpperCase() === getUserPlan(user!);

    const subscribe = async (title: PlanTitle) => {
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

        try {
            setLoading(title);
            const response = await api.post("/payments/checkout-session", { priceId });
            window.location.href = response.data.url;
        } catch (error: unknown) {
            console.log(error);
            if (isAxiosError(error)) {
                addToast({
                    title: "Error",
                    description: error.response?.data?.message || "Something went wrong",
                    color: "danger",
                });
            }
        } finally {
            setLoading(null);
        }
    };

    return { subscribe, loading, isCurrent, isLoggedIn: !!accessToken };
}
