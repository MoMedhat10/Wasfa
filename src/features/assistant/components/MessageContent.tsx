import { memo, useMemo } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown, { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ExternalLink } from "lucide-react";
import { linkTarget } from "../utils/links";

const LINK = "text-primary underline underline-offset-2 outline-none hover:text-primary-hover focus-visible:shadow-focus rounded-[2px]";

/**
 * Each Markdown element with the app's tokens (FD-021). Text blocks get dir="auto", so an Arabic
 * line reads right to left and an English one left to right, even in the same reply (FD-022).
 * `node` is react-markdown's syntax tree node: it's taken out so it never reaches the DOM.
 */
function markdownComponents(onNavigate?: () => void): Components {
    return {
        p: ({ node: _node, ...props }) => <p dir="auto" className="my-2 first:mt-0 last:mb-0" {...props} />,
        strong: ({ node: _node, ...props }) => <strong className="font-semibold text-ink" {...props} />,
        em: ({ node: _node, ...props }) => <em className="italic" {...props} />,
        ul: ({ node: _node, ...props }) => <ul className="my-2 list-disc space-y-1 ps-5 first:mt-0 last:mb-0" {...props} />,
        ol: ({ node: _node, ...props }) => <ol className="my-2 list-decimal space-y-1 ps-5 first:mt-0 last:mb-0" {...props} />,
        li: ({ node: _node, ...props }) => <li dir="auto" className="ps-1 marker:text-ink-subtle" {...props} />,
        h1: ({ node: _node, ...props }) => <h3 dir="auto" className="mb-1 mt-3 font-display text-[18px] leading-tight first:mt-0" {...props} />,
        h2: ({ node: _node, ...props }) => <h3 dir="auto" className="mb-1 mt-3 font-display text-[18px] leading-tight first:mt-0" {...props} />,
        h3: ({ node: _node, ...props }) => <h3 dir="auto" className="mb-1 mt-3 font-display text-[18px] leading-tight first:mt-0" {...props} />,
        h4: ({ node: _node, ...props }) => <h4 dir="auto" className="mb-1 mt-3 font-semibold first:mt-0" {...props} />,
        h5: ({ node: _node, ...props }) => <h4 dir="auto" className="mb-1 mt-3 font-semibold first:mt-0" {...props} />,
        h6: ({ node: _node, ...props }) => <h4 dir="auto" className="mb-1 mt-3 font-semibold first:mt-0" {...props} />,
        code: ({ node: _node, ...props }) => <code className="rounded-[4px] bg-surface-muted px-1 text-[0.9em]" {...props} />,
        pre: ({ node: _node, ...props }) => (
            <pre
                className="my-2 overflow-x-auto rounded-[12px] bg-surface-muted p-3 text-[13px] [&>code]:bg-transparent [&>code]:p-0"
                {...props}
            />
        ),
        blockquote: ({ node: _node, ...props }) => (
            <blockquote dir="auto" className="my-2 border-s-2 border-line ps-3 text-ink-muted" {...props} />
        ),
        table: ({ node: _node, ...props }) => (
            <div className="my-2 overflow-x-auto">
                <table className="border-collapse text-sm" {...props} />
            </div>
        ),
        th: ({ node: _node, ...props }) => <th className="border border-line px-2 py-1 text-start font-semibold" {...props} />,
        td: ({ node: _node, ...props }) => <td className="border border-line px-2 py-1 text-start" {...props} />,
        hr: ({ node: _node, ...props }) => <hr className="my-3 border-line" {...props} />,
        // The prompt forbids images. If one slips through, show its alt text and never load it.
        img: ({ alt }) => <>{alt}</>,
        a: ({ href, children }) => {
            const target = linkTarget(href);
            if (target.kind === "internal") {
                return (
                    <Link to={target.to} onClick={onNavigate} className={LINK}>
                        {children}
                    </Link>
                );
            }
            if (target.kind === "external") {
                return (
                    <a href={target.href} target="_blank" rel="noopener noreferrer nofollow" className={LINK}>
                        {children}
                        <ExternalLink size={12} aria-hidden className="ms-0.5 inline align-baseline" />
                        <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                );
            }
            return <>{children}</>;
        },
    };
}

const REMARK_PLUGINS = [remarkGfm];

interface Props {
    markdown: string;
    /** Called when an in-app link is followed (the widget closes itself on mobile, step 8). */
    onNavigate?: () => void;
    /** Text size and color; replies use the body style. */
    className?: string;
}

/**
 * An assistant reply as Markdown (FD-019). HTML is dropped, not rendered (the backend strips it too),
 * images show only their alt text, and dangerous URLs are removed by react-markdown's urlTransform.
 * Memoized: earlier replies don't re-parse while the user types.
 */
function MessageContent({ markdown, onNavigate, className = "text-body text-ink" }: Props) {
    const components = useMemo(() => markdownComponents(onNavigate), [onNavigate]);
    return (
        <div className={className}>
            <ReactMarkdown remarkPlugins={REMARK_PLUGINS} skipHtml components={components}>
                {markdown}
            </ReactMarkdown>
        </div>
    );
}

export default memo(MessageContent);
