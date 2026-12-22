import { matchPath } from "react-router-dom";

/**
 * Pages that show the assistant button (FD-042). The widget sits outside <Routes>, so an allowlist is the only way to skip 404s,
 * the same as the ad popup's AD_ROUTES. Not on /assistant (the full page is there), auth, admin or checkout pages.
 */
export const WIDGET_ROUTES = ["/", "/recipe/:id", "/search", "/favorites", "/shopping-list", "/profile", "/plans"] as const;

export const isWidgetRoute = (pathname: string) => WIDGET_ROUTES.some((pattern) => matchPath(pattern, pathname) !== null);
