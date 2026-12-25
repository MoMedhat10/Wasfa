import { RotateCw } from "lucide-react";
import { PageLoadError } from "../lib/lazyPage";
import Notepad, { NOTEPAD_LINE, NOTEPAD_LINK, NotepadLinkContent } from "./Notepad";
import WasfaLogo from "./WasfaLogo";

interface Props {
    error: unknown;
    /** The whole app is down: fill the screen, with the logo in place of the header. */
    fullScreen?: boolean;
}

/**
 * Shown instead of a page, or the whole app, that crashed. No router, HeroUI, GSAP or app state in here: any of them may be
 * what broke. So the links are plain ones, which also start the app afresh.
 */
export default function ErrorScreen({ error, fullScreen = false }: Props) {
    const loadFailed = error instanceof PageLoadError;
    const email = import.meta.env.VITE_SUPPORT_EMAIL;
    const atHome = window.location.pathname === "/";

    const rows = [
        <button key="reload" type="button" onClick={() => window.location.reload()} className={`${NOTEPAD_LINK} w-full cursor-pointer border-0 bg-transparent text-left font-body`}>
            <NotepadLinkContent number={1} end={<RotateCw size={17} />}>Reload the page</NotepadLinkContent>
        </button>,
    ];
    if (!atHome) {
        rows.push(
            <a key="home" href="/" className={NOTEPAD_LINK}>
                <NotepadLinkContent number={rows.length + 1}>Go to the home page</NotepadLinkContent>
            </a>,
        );
    }
    if (email) {
        rows.push(
            <a key="email" href={`mailto:${email}?subject=${encodeURIComponent("Something broke on Wasfa")}`} className={NOTEPAD_LINK}>
                <NotepadLinkContent number={rows.length + 1}>Tell us what happened</NotepadLinkContent>
            </a>,
        );
    }

    return (
        <div
            role="alert"
            className={`flex flex-col items-center justify-center gap-10 px-[clamp(16px,4vw,56px)] py-[clamp(40px,6vw,88px)] text-ink ${fullScreen ? "min-h-dvh bg-canvas" : "min-h-[72vh]"}`}
        >
            {fullScreen && <WasfaLogo />}
            <Notepad
                title={loadFailed ? "Couldn’t load this page." : "Something boiled over."}
                tag="Oops"
                footer={
                    <span className="text-[13px] text-ink-muted">
                        {loadFailed ? "Check your connection, then try again." : "It’s our fault, not yours."}
                    </span>
                }
            >
                <ol className="m-0 flex list-none flex-col p-0">
                    {rows.map((row) => (
                        <li key={row.key} className={NOTEPAD_LINE}>{row}</li>
                    ))}
                </ol>
            </Notepad>
        </div>
    );
}
