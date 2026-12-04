import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import useAuthStore from "@/features/auth/store/auth";
import { useAuthScene } from "@/features/auth/context/AuthSceneContext";
import { useStaggerIn } from "@/features/auth/hooks/useStaggerIn";
import AuthHeading from "@/features/auth/components/ui/AuthHeading";
import AuthButton, { buttonClasses } from "@/features/auth/components/ui/AuthButton";

/** Shown (inside AuthLayout) when a suspended account signs in. */
const BannedPage = () => {
    const navigate = useNavigate();
    const { removeAccessToken } = useAuthStore();
    const [signingOut, setSigningOut] = useState(false);

    useAuthScene({ filled: 0, banned: true, caption: "We’re here if you need us." });

    const containerRef = useRef<HTMLDivElement>(null);
    useStaggerIn(containerRef, "banned");

    useEffect(() => {
        const previous = document.title;
        document.title = "Account suspended | Wasfa";
        return () => { document.title = previous; };
    }, []);

    const handleSignOut = async () => {
        setSigningOut(true);
        // Login set a refresh cookie even for suspended accounts — clear it.
        // Plain axios on purpose: the shared client's 401 handler would hard-redirect.
        await axios
            .post(`${import.meta.env.VITE_BASE_URL}/auth/logout`, {}, { withCredentials: true })
            .catch(() => undefined);
        removeAccessToken();
        useAuthStore.persist.clearStorage();
        navigate("/login", { replace: true });
    };

    return (
        <div ref={containerRef} className="flex flex-col gap-6">
            <AuthHeading eyebrow="Account suspended" tone="subtle" title="Your account is on hold">
                It was restricted for breaking our community guidelines or terms of service. If you think this is a mistake, our team will take a look.
            </AuthHeading>
            <div data-in className="flex flex-wrap gap-2.5">
                <a
                    href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL}`}
                    className={`${buttonClasses("dark")} min-w-[160px] flex-1`}
                >
                    Contact support
                </a>
                <AuthButton
                    variant="outline"
                    onClick={handleSignOut}
                    loading={signingOut}
                    loadingText="Signing out…"
                    className="min-w-[160px] flex-1"
                >
                    Sign out
                </AuthButton>
            </div>
        </div>
    );
};

export default BannedPage;
