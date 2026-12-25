import { Outlet } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/footer";
import PageBoundary from "../components/PageBoundary";

export default function MainLayout() {
    return (
        <div>
            <Header />
            <PageBoundary>
                <Outlet />
            </PageBoundary>
            <Footer />
        </div>
    );
}
