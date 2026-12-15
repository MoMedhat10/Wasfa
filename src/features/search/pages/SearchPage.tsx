import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import useReducedMotion from "@/common/hooks/useReducedMotion";
import useMagnet from "@/common/hooks/useMagnet";
import { SortKey } from "../types";
import useSearchList from "../hooks/useSearchList";
import useMatches from "../hooks/useMatches";
import useSearchQuota from "../hooks/useSearchQuota";
import useIngredientIndex from "../hooks/useIngredientIndex";
import useSearchMotion, { dealCards } from "../hooks/useSearchMotion";
import { groupMatches, headlineFor, pairsFor } from "../utils/group";
import ListCard from "../components/ListCard";
import PairChips from "../components/PairChips";
import ResultsHead from "../components/ResultsHead";
import FreeNote from "../components/FreeNote";
import ResultGroup from "../components/ResultGroup";
import ComboCards from "../components/ComboCards";
import SearchSkeleton from "../components/SearchSkeleton";
import SearchError from "../components/SearchError";
import SearchLimitReached from "../components/SearchLimitReached";
import { searchLimitOf } from "../utils/quota";

const MAIN =
    "mx-auto flex w-full max-w-[1240px] flex-1 flex-wrap items-start gap-[clamp(32px,4vw,56px)] px-[clamp(16px,4vw,56px)] pb-[clamp(64px,8vw,112px)] pt-[clamp(28px,4vw,56px)]";

const MORE_ID = "search-worth-a-shop";

export default function SearchPage() {
    useDocumentMeta({ title: "Find recipes by ingredient", description: "Write down what’s in your kitchen and see what you can cook tonight, best matches first.", path: "/search" });
    const reduced = useReducedMotion();
    const rootRef = useRef<HTMLElement>(null);
    const resultsRef = useRef<HTMLDivElement>(null);
    const { list, searched, add, remove, clear: clearList, search, searchFor, dirty, full } = useSearchList();
    const [sort, setSort] = useState<SortKey>("match");
    const [showMore, setShowMore] = useState(false);

    // Results follow the list last searched, not the one being written.
    const hasList = searched.length > 0;
    const matches = useMatches(searched);
    const quota = useSearchQuota();
    const index = useIngredientIndex();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, []);
    useMagnet(reduced);
    useSearchMotion(rootRef, reduced);

    // A disabled query (empty list) still holds the last list's results as placeholder; ignore them.
    const recipes = hasList ? matches.data : undefined;
    const loading = hasList && matches.isPending;
    const failed = hasList && matches.isError && !matches.isPlaceholderData;
    const limit = failed ? searchLimitOf(matches.error) : undefined;
    const busy = hasList && matches.isPlaceholderData;
    const groups = useMemo(() => (recipes ? groupMatches(recipes, sort) : null), [recipes, sort]);
    const live = !!groups && !loading && !failed;
    const noMatch = live && groups.all.length === 0;

    const { headline, sub } = headlineFor(searched, groups, limit ? "limit" : failed ? "error" : loading ? "loading" : "ready");
    const pairs = live ? pairsFor(groups.one) : [];
    const lockedCount = live ? groups.all.filter(r => r.locked).length : 0;
    const combos = index.data?.combos ?? [];
    const moreOpen = !!groups && (showMore || (!groups.now.length && !groups.one.length));

    // Deal the cards after the list or sort changes, once fresh results are on the page.
    const dealKey = live && !busy ? `${searched.join(",")}|${sort}|${matches.dataUpdatedAt}` : hasList ? null : "empty";
    useLayoutEffect(() => {
        if (dealKey) dealCards(resultsRef.current, reduced);
    }, [dealKey, reduced]);
    // Opening "Worth a shop" deals only its own cards.
    useLayoutEffect(() => {
        if (showMore) dealCards(document.getElementById(MORE_ID), reduced);
    }, [showMore, reduced]);

    const clear = () => { clearList(); setShowMore(false); };

    return (
        <main ref={rootRef} className={MAIN}>
            <aside
                aria-label="Your ingredients"
                className="flex min-w-0 max-w-[380px] flex-[1_1_300px] flex-col gap-[22px] lg:sticky lg:top-[104px]"
            >
                <ListCard
                    list={list}
                    onAdd={add}
                    onRemove={remove}
                    onClear={clear}
                    onSearch={() => { search(); setShowMore(false); }}
                    dirty={dirty}
                    quota={quota.data}
                    names={index.data?.ingredients ?? []}
                    full={full}
                    reduced={reduced}
                />
                {pairs.length > 0 && <PairChips pairs={pairs} onAdd={add} />}
            </aside>

            <section aria-label="Results" className="flex min-w-0 flex-[999_1_460px] flex-col gap-[clamp(28px,3.4vw,44px)]">
                <ResultsHead
                    headline={headline}
                    sub={sub}
                    sort={sort}
                    onSort={live && groups.all.length > 0 ? setSort : null}
                />

                {lockedCount > 0 && <FreeNote count={lockedCount} />}

                <div ref={resultsRef} className="flex flex-col gap-[clamp(28px,3.4vw,44px)]">
                    {live && groups.all.length > 0 && (
                        <div
                            className="flex flex-col gap-[clamp(36px,4vw,52px)] transition-opacity duration-200"
                            style={{ opacity: busy ? 0.4 : 1 }}
                        >
                            {groups.now.length > 0 && (
                                <ResultGroup title="Cook now" note="Everything’s on your list." recipes={groups.now} reduced={reduced} />
                            )}
                            {groups.one.length > 0 && (
                                <ResultGroup title="One thing short" note="Grab one ingredient." recipes={groups.one} reduced={reduced} />
                            )}
                            {groups.more.length > 0 && (
                                <ResultGroup
                                    id={MORE_ID}
                                    title="Worth a shop"
                                    note="Two or more to buy."
                                    recipes={groups.more}
                                    reduced={reduced}
                                    collapse={groups.now.length || groups.one.length
                                        ? { open: moreOpen, onToggle: () => setShowMore(s => !s) }
                                        : undefined}
                                />
                            )}
                        </div>
                    )}

                    {(!hasList || noMatch) && combos.length > 0 && (
                        <ComboCards combos={combos} onPick={(items) => { searchFor(items); setShowMore(false); }} />
                    )}

                    {loading && <SearchSkeleton />}
                    {limit && <SearchLimitReached quota={limit} />}
                    {failed && !limit && <SearchError onRetry={() => matches.refetch()} />}
                </div>
            </section>
        </main>
    );
}
