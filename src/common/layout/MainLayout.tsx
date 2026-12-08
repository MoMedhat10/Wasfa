import { Outlet } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/footer";

export default function MainLayout() {
    return (
        <div>
            <Header />
            <Outlet />
            <Footer />
        </div>
    );
}
