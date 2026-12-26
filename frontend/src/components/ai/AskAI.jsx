import { useState } from "react";

import {
    Sparkles,
    Send,
    LoaderCircle,
    Database,
    MessageCircle
} from "lucide-react";

import {
    aiAPI,
    getErrorMessage
} from "../../services/api";

const suggestedQuestions = [
    "What is the current score?",
    "Who is the top scorer?",
    "What is the current run rate?",
    "Summarize this innings."
];

export default function AskAI({ matchId }) {

    const [question, setQuestion] = useState("");
    const [conversation, setConversation] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function askQuestion(value) {

        const cleaned = value.trim();

        if (!cleaned || loading || cleaned.length > 500) return;

        setLoading(true);
        setError("");
        setQuestion("");

        const id = crypto.randomUUID();

        setConversation((previous) => [

            ...previous,
            {
                id,
                question: cleaned,
                answer: null
            }

        ].slice(-20));

        try {

            const response = await aiAPI.ask(matchId, cleaned);

            setConversation((previous) =>

                previous.map((item) =>

                    item.id === id

                        ? {
                            ...item,
                            answer: response.data.answer
                        }

                        : item
                )
            );

        } catch (err) {

            setError(getErrorMessage(err));

            setConversation((previous) =>

                previous.map((item) =>

                    item.id === id

                        ? {
                            ...item,
                            answer: "Unable to answer this question right now."
                        }

                        : item
                )
            );

        } finally {

            setLoading(false);
        }
    }

    function handleSubmit(event) {

        event.preventDefault();

        askQuestion(question);
    }

    return (

        <section className="bg-panel border border-ai/25 rounded-2xl overflow-hidden">

            <div className="p-5 border-b border-border bg-ai/5">

                <div className="flex items-center gap-3">

                    <div className="p-3 rounded-xl bg-ai/15 text-ai">

                        <Sparkles size={23} />

                    </div>

                    <div>

                        <h2 className="font-bold">

                            Ask Krikbuzz AI

                        </h2>

                        <p className="text-muted text-xs mt-1">

                            Your intelligent cricket companion

                        </p>

                    </div>

                </div>

                <div className="flex items-center gap-2 text-ai text-[11px] mt-4">

                    <Database size={14} />

                    Grounded in stored match statistics

                </div>

            </div>

            <div className="p-4 max-h-96 overflow-y-auto space-y-4">

                {conversation.length === 0 && (

                    <>

                        <p className="text-sm text-muted leading-relaxed">

                            Ask me about the score, players,
                            run rates or match performance.

                        </p>

                        <div className="space-y-2">

                            {suggestedQuestions.map((suggestion) => (

                                <button
                                    key={suggestion}
                                    disabled={loading}
                                    onClick={() => askQuestion(suggestion)}
                                    className="w-full flex items-center gap-2 text-left bg-background border border-border hover:border-ai/50 rounded-xl p-3 text-xs transition-colors"
                                >

                                    <MessageCircle
                                        size={14}
                                        className="text-ai shrink-0"
                                    />

                                    {suggestion}

                                </button>
                            ))}

                        </div>

                    </>
                )}

                {conversation.map((item) => (

                    <div key={item.id} className="space-y-3">

                        <div className="flex justify-end">

                            <p className="bg-primary/10 border border-primary/20 rounded-xl p-3 text-sm max-w-[90%] break-words">

                                {item.question}

                            </p>

                        </div>

                        <div className="flex items-start gap-2">

                            <div className="bg-ai/15 rounded-lg p-2 text-ai shrink-0">

                                <Sparkles size={15} />

                            </div>

                            <div className="bg-background border border-border rounded-xl p-3 text-sm leading-relaxed flex-1 min-w-0 whitespace-pre-wrap break-words">

                                {item.answer ?? (

                                    <span className="flex items-center gap-2 text-muted">

                                        <LoaderCircle
                                            size={15}
                                            className="animate-spin"
                                        />

                                        Analyzing match data...

                                    </span>
                                )}

                            </div>

                        </div>

                    </div>
                ))}

            </div>

            <div className="border-t border-border p-4">

                {error && (

                    <p role="alert" className="text-rose-300 text-xs mb-3">

                        {error}

                    </p>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-2"
                >

                    <input
                        type="text"
                        aria-label="Ask a cricket question"
                        placeholder="Ask about this match..."
                        value={question}
                        maxLength={500}
                        disabled={loading}
                        onChange={(event) => setQuestion(event.target.value)}
                        className="flex-1 min-w-0 bg-background border border-border rounded-xl p-3 text-sm"
                    />

                    <button
                        type="submit"
                        aria-label="Ask AI"
                        disabled={loading || !question.trim()}
                        className="bg-ai text-background p-3 rounded-xl"
                    >

                        {loading
                            ? <LoaderCircle size={18} className="animate-spin" />
                            : <Send size={18} />}

                    </button>

                </form>

                <p className="text-muted text-[10px] mt-3 leading-relaxed">

                    Answers use recorded match data. Information
                    outside the available statistics may be unavailable.

                </p>

            </div>

        </section>
    );
}