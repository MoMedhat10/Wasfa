interface WasfaLogoProps {
    /** Scales the bowl mark (in px of its em box). Default 9. */
    markSize?: number;
    /** Wordmark size in px. Default 24. */
    wordSize?: number;
    className?: string;
}

/** Wasfa brand mark: three ingredients over a terracotta bowl, plus the Gloock wordmark. */
export default function WasfaLogo({ markSize = 9, wordSize = 24, className = "" }: WasfaLogoProps) {
    return (
        <span className={`inline-flex items-center gap-2.5 text-ink ${className}`}>
            <span aria-hidden="true" className="relative inline-block h-[3em] w-[4em]" style={{ fontSize: markSize }}>
                <span className="absolute bottom-[1.72em] left-[0.5em] h-[0.95em] w-[0.95em] rounded-full bg-mustard" />
                <span className="absolute bottom-[2.05em] left-[1.52em] h-[0.95em] w-[0.95em] rounded-full bg-sage" />
                <span className="absolute bottom-[1.72em] left-[2.55em] h-[0.95em] w-[0.95em] rounded-full bg-ink" />
                <span className="absolute bottom-0 left-0 h-[2em] w-[4em] rounded-b-[2em] bg-terracotta" />
            </span>
            <span className="font-display leading-none" style={{ fontSize: wordSize }}>Wasfa</span>
        </span>
    );
}
