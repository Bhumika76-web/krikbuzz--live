import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    MessagesSquare,
    ShieldCheck,
    Send,
    LoaderCircle
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import {
    chatAPI,
    getErrorMessage
} from "../../services/api";

import { formatTime } from "../../utils/cricket";

function mergeMessages(...groups) {

    const unique = new Map();

    for (const group of groups) {

        for (const message of group) {

            unique.set(String(message.id), message);
        }
    }

    return [...unique.values()]
        .sort((a, b) => Number(a.id) - Number(b.id))
        .slice(-100);
}

export default function LiveChat({
    matchId,
    chatEvents,
    connectionVersion
}) {

    const { user } = useAuth();

    const [history, setHistory] = useState([]);
    const [sentMessages, setSentMessages] = useState([]);
    const [text, setText] = useState("");
    const [sending, setSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [historyError, setHistoryError] = useState("");
    const [sendError, setSendError] = useState("");

    const messages = mergeMessages(
        history,
        sentMessages,
        chatEvents.filter(
            (message) => message.match_id === matchId
        )
    );

    useEffect(() => {

        let active = true;

        async function loadHistory() {

            try {

                const response = await chatAPI.getMessages(matchId);

                if (!active) return;

                setHistory(response.data.messages || []);
                setHistoryError("");

            } catch (err) {

                if (active) {

                    setHistoryError(getErrorMessage(err));
                }

            } finally {

                if (active) setLoading(false);
            }
        }

        loadHistory();

        return () => {
            active = false;
        };

    }, [matchId, connectionVersion]);

    async function handleSend(event) {

        event.preventDefault();

        const message = text.trim();

        if (!message || !user || sending) return;

        setSending(true);
        setSendError("");

        try {

            const response = await chatAPI.sendMessage(
                matchId,
                message
            );

            if (response.data.message?.id) {

                setSentMessages((previous) =>
                    mergeMessages(previous, [response.data.message])
                );
            }

            setText("");

        } catch (err) {

            if (err.response?.status === 422) {

                setSendError(
                    "Your message was blocked by AI moderation. Please keep the conversation respectful."
                );

            } else if (err.response?.status === 429) {

                setSendError(
                    "You're sending messages too quickly. Please wait a few seconds."
                );

            } else {

                setSendError(getErrorMessage(err));
            }

        } finally {

            setSending(false);
        }
    }

    return (

        <section className="bg-panel border border-border rounded-2xl overflow-hidden">

            <div className="p-5 border-b border-border">

                <div className="flex items-center justify-between gap-2">

                    <h2 className="font-bold flex items-center gap-2">

                        <MessagesSquare
                            size={20}
                            className="text-primary"
                        />

                        Fan zone

                    </h2>

                    <span className="flex items-center gap-1 text-ai text-[10px]">

                        <ShieldCheck size={14} />

                        AI moderated

                    </span>

                </div>

                <p className="text-muted text-xs mt-2">

                    Talk cricket. Celebrate together.

                </p>

            </div>

            <div
                role="log"
                aria-label="Live fan messages"
                className="h-80 overflow-y-auto p-4 flex flex-col gap-4"
            >

                {loading && (

                    <LoaderCircle
                        className="animate-spin text-primary mx-auto"
                    />
                )}

                {historyError && (

                    <p role="alert" className="text-rose-300 text-xs">

                        {historyError}

                    </p>
                )}

                {!loading && messages.length === 0 && (

                    <p className="text-muted text-sm text-center my-auto">

                        Be the first to start the conversation.

                    </p>
                )}

                {messages.map((message) => {

                    const ownMessage =
                        user?.id === message.user_id;

                    return (

                        <article
                            key={message.id}
                            className={`flex gap-2 ${
                                ownMessage ? "flex-row-reverse" : ""
                            }`}
                        >

                            <div className="w-8 h-8 shrink-0 rounded-full bg-background border border-border grid place-items-center text-primary text-xs font-bold">

                                {message.name?.charAt(0).toUpperCase() || "F"}

                            </div>

                            <div className={`max-w-[85%] min-w-0 ${
                                ownMessage ? "text-right" : ""
                            }`}>

                                <div className="flex items-center gap-2 flex-wrap">

                                    <span className="text-primary text-xs font-semibold">

                                        {ownMessage ? "You" : message.name}

                                    </span>

                                    {message.role === "admin" && (

                                        <span className="text-ai text-[10px]">

                                            Admin

                                        </span>
                                    )}

                                    <span className="text-muted text-[10px]">

                                        {formatTime(message.created_at)}

                                    </span>

                                </div>

                                <p className={`mt-1 p-3 rounded-xl text-sm break-words text-left ${
                                    ownMessage
                                        ? "bg-primary/10 border border-primary/20"
                                        : "bg-background border border-border"
                                }`}>

                                    {message.text}

                                </p>

                            </div>

                        </article>
                    );
                })}

            </div>

            <div className="p-4 border-t border-border">

                {sendError && (

                    <p role="alert" className="text-rose-300 text-xs mb-3">

                        {sendError}

                    </p>
                )}

                {user ? (

                    <form onSubmit={handleSend}>

                        <div className="flex items-center gap-2">

                            <input
                                type="text"
                                aria-label="Chat message"
                                placeholder="Share your thoughts..."
                                value={text}
                                maxLength={500}
                                disabled={sending}
                                onChange={(event) => {
                                    setText(event.target.value);
                                    setSendError("");
                                }}
                                className="flex-1 min-w-0 bg-background border border-border rounded-xl p-3 text-sm"
                            />

                            <button
                                type="submit"
                                aria-label="Send message"
                                disabled={!text.trim() || sending}
                                className="bg-primary text-background rounded-xl p-3"
                            >

                                {sending
                                    ? <LoaderCircle size={18} className="animate-spin" />
                                    : <Send size={18} />}

                            </button>

                        </div>

                        <p className="text-muted text-[10px] mt-2">

                            {text.length}/500 · Keep it respectful.

                        </p>

                    </form>

                ) : (

                    <Link
                        to="/login"
                        className="block text-center bg-primary/10 border border-primary/20 text-primary rounded-xl py-3 text-sm font-semibold"
                    >

                        Sign in to join the conversation

                    </Link>
                )}

            </div>

        </section>
    );
}