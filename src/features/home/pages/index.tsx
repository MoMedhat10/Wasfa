import { jwtDecode } from "jwt-decode";
import useAuthStore from "@/features/auth/store/auth";
import { useFetchUser } from "@/features/profile/hooks/useFetchUser";
import { JwtPayload } from "@/features/recipe/components/reviewForm/ReviewForm";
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

export default function Home() {
    const { accessToken } = useAuthStore();
    const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;
    const { user } = useFetchUser(decoded?._id!);

    const isPremium = user?.subscription?.status === "active";
    const type = isPremium ? "" : "free";

    const reduced = useReducedMotion();
    const scrollToId = useHomeMotion(reduced);
    const browse = () => scrollToId("gallery");

    const cta: CtaTarget = accessToken
        ? { label: "Start cooking", to: "/search" }
        : { label: "Start cooking — free", to: "/register" };

    return (
        <div className="min-h-screen bg-canvas text-ink">
            <ViewBubble reduced={reduced} />
            <HeroDeck type={type} reduced={reduced} onBrowse={browse} />
            <ScrollStory reduced={reduced} cta={cta} onBrowse={browse} />
            <HomeGallery isPremium={isPremium} type={type} reduced={reduced} />
            {!decoded?.isAdmin && <PlansSection reduced={reduced} />}
            <HomeFaq reduced={reduced} />
            <StepsBand reduced={reduced} cta={cta} />
        </div>
    );
}
