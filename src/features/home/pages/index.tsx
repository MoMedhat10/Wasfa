import { useEffect } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { useFetchUser } from "@/features/profile/hooks/useFetchUser";
import { JwtPayload } from "@/common/types/Jwt";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useHomeMotion from "../hooks/useHomeMotion";
import { CtaTarget } from "../constants";
import HeroDeck from "../components/HeroDeck";
import ScrollStory from "../components/ScrollStory";
import HomeGallery from "../components/HomeGallery";
import PlansSection from "../components/PlansSection";
import HomeFaq from "../components/HomeFaq";
import StepsBand from "../components/StepsBand";
import ViewBubble from "../components/ViewBubble";
import Footer from "@/common/components/footer";
import Header from "@/common/components/Header/Header";

const STOP_EVENTS = ["wheel", "touchstart", "keydown"] as const;

export default function Home() {
    useDocumentMeta({ path: "/" });
    const location = useLocation();
    const { accessToken } = useAuthStore();
    const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;
    const { user } = useFetchUser(decoded?._id!);

    const isPremium = user?.subscription?.status === "active";
    const type = isPremium ? "" : "free";

    const reduced = useReducedMotion();
    const scrollToId = useHomeMotion(reduced);
    const browse = () => scrollToId("gallery");

    
    useEffect(() => {
        let id: string;
        try {
            id = decodeURIComponent(location.hash.slice(1));
        } catch {
            return; // a malformed link (e.g. "/#%"): ignore it rather than crash the page
        }
        if (!id) return;

        const go = () => scrollToId(id);
        const frame = requestAnimationFrame(go);
        const observer = new ResizeObserver(go);
        observer.observe(document.body);
        const stop = () => {
            observer.disconnect();
            clearTimeout(timer);
            STOP_EVENTS.forEach((e) => window.removeEventListener(e, stop));
        };
        const timer = setTimeout(stop, 2000);
        STOP_EVENTS.forEach((e) => window.addEventListener(e, stop, { passive: true }));

        return () => {
            cancelAnimationFrame(frame);
            stop();
        };
    }, [location.hash, location.key, scrollToId]);

    const cta: CtaTarget = accessToken
        ? { label: "Start cooking", to: "/search" }
        : { label: "Start cooking — free", to: "/register" };

    return (
        <>
            <Header />
            <div className="min-h-screen bg-canvas text-ink">
                <ViewBubble reduced={reduced} />
                <HeroDeck type={type} reduced={reduced} onBrowse={browse} />
                <ScrollStory reduced={reduced} cta={cta} onBrowse={browse} />
                <HomeGallery isPremium={isPremium} type={type} reduced={reduced} />
                {!decoded?.isAdmin && <PlansSection reduced={reduced} />}
                <HomeFaq reduced={reduced} />
                <StepsBand reduced={reduced} cta={cta} />
            </div>
            <Footer wordmark />
        </>
    );
}
