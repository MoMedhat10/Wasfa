import { InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { addToast } from "@/common/lib/toast";
import { apiMessage } from "@/features/auth/utils/apiError";
import { deleteSession, renameSession } from "../services";
import { SessionDetail, SessionPage } from "../types";
import { removeFromPages, renameInPages } from "../utils/cache";
import { useAssistantKeys } from "./keys";

type Pages = InfiniteData<SessionPage>;

/** Rename (optimistic, FD-037) and delete (once the server agrees, FD-038) a conversation. Navigation is the caller's job. */
export default function useSessionActions() {
    const { keys } = useAssistantKeys();
    const queryClient = useQueryClient();

    const setTitle = (id: string, title: string) => {
        queryClient.setQueryData<Pages>(keys.sessions, (d) => renameInPages(d, id, title));
        queryClient.setQueryData<SessionDetail>(keys.session(id), (d) => d && { ...d, title });
    };

    const renameMutation = useMutation({
        mutationFn: ({ id, title }: { id: string; title: string }) => renameSession(id, title),
        onMutate: async ({ id, title }) => {
            await Promise.all([
                queryClient.cancelQueries({ queryKey: keys.sessions }),
                queryClient.cancelQueries({ queryKey: keys.session(id) }),
            ]);
            const prevList = queryClient.getQueryData<Pages>(keys.sessions);
            const prevSession = queryClient.getQueryData<SessionDetail>(keys.session(id));
            setTitle(id, title);
            return { prevList, prevSession };
        },
        // The server tidies the title (spaces), so show its version.
        onSuccess: (view) => setTitle(view.id, view.title),
        onError: (err, { id }, ctx) => {
            queryClient.setQueryData(keys.sessions, ctx?.prevList);
            queryClient.setQueryData(keys.session(id), ctx?.prevSession);
            addToast({ title: "Couldn’t rename", description: apiMessage(err), color: "danger" });
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: keys.sessions }),
    });

    const removeMutation = useMutation({
        mutationFn: deleteSession,
        onSuccess: (_data, id) => {
            queryClient.removeQueries({ queryKey: keys.session(id) });
            queryClient.setQueryData<Pages>(keys.sessions, (d) => removeFromPages(d, id));
        },
        onError: (err) => addToast({ title: "Couldn’t delete", description: apiMessage(err), color: "danger" }),
    });

    return {
        rename: (id: string, title: string) => renameMutation.mutate({ id, title }),
        /** `opts.onDone` runs after the cache is updated, e.g. to leave the deleted chat; `opts.onError` after the toast. */
        remove: (id: string, opts?: { onDone?: () => void; onError?: () => void }) =>
            removeMutation.mutate(id, { onSuccess: () => opts?.onDone?.(), onError: () => opts?.onError?.() }),
        isRenaming: renameMutation.isPending,
        isRemoving: removeMutation.isPending,
    };
}
