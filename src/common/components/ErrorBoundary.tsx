import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
    /** What to show instead of the children; null shows nothing. */
    fallback: (error: unknown) => ReactNode;
    /** A change clears the error, e.g. the pathname. */
    resetKey?: string;
    children: ReactNode;
}

/** Catches errors thrown while its children render. Error boundaries have to be classes. */
export default class ErrorBoundary extends Component<Props, { caught: { error: unknown } | null }> {
    state: { caught: { error: unknown } | null } = { caught: null };

    static getDerivedStateFromError(error: unknown) {
        return { caught: { error } };
    }

    componentDidCatch(error: unknown, info: ErrorInfo) {
        console.error("Render failed:", error, info.componentStack);
    }

    componentDidUpdate(prev: Props) {
        if (this.state.caught && prev.resetKey !== this.props.resetKey) this.setState({ caught: null });
    }

    render() {
        return this.state.caught ? this.props.fallback(this.state.caught.error) : this.props.children;
    }
}
