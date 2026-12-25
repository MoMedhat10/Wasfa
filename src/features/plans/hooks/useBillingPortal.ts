import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { addToast } from "@/common/lib/toast";
import api from "@/common/api";
import { PlanKey } from "@/features/profile/constants";

/** Where Stripe's billing portal sends the user back to (checked against a list on the server). */
export type PortalReturn = "plans" | "profile";

/** Opens the Stripe billing portal, where paid users manage, switch or cancel their plan. */
export function useBillingPortal(returnTo?: PortalReturn) {
    const [opening, setOpening] = useState(false);

    // Back from Stripe can restore this page from the back/forward cache with `opening` still set.
    useEffect(() => {
        const onShow = (e: PageTransitionEvent) => {
            if (e.persisted) setOpening(false);
        };
        window.addEventListener("pageshow", onShow);
        return () => window.removeEventListener("pageshow", onShow);
    }, []);

    /**
     * With `plan`, Stripe opens straight on the confirm screen for switching to it
     * (FREE: cancelling). Resolves true once the browser is on its way to Stripe,
     * false if the portal couldn't be opened.
     */
    const open = async (plan?: PlanKey): Promise<boolean> => {
        if (opening) return false;
        setOpening(true);
        try {
            const { data } = await api.get("/payments/create-portal-session", { params: { return: returnTo, plan } });
            window.location.href = data.url;
            return true;
        } catch (error: unknown) {
            setOpening(false);
            addToast({
                title: "Couldn't open billing",
                description: (isAxiosError(error) && error.response?.data?.message) || "Something went wrong, please try again later.",
                color: "danger",
            });
            return false;
        }
    };

    return { open, opening };
}
