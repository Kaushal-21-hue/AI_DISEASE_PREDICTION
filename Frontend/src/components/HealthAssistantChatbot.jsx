import {
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { AuthContext } from "../context/AuthContext";
import chatService from "../services/chatService";
import "./HealthAssistantChatbot.css";

const QUICK_QUESTIONS = [
    "What does my prediction mean?",
    "How can I reduce my risk?",
    "What foods should I avoid?",
    "What lifestyle changes should I make?",
    "When should I consult a doctor?",
    "Why is my diabetes risk high?",
];

export default function HealthAssistantChatbot() {
    const { user } = useContext(AuthContext);

    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [chatId, setChatId] = useState(null);
    const [draft, setDraft] = useState("");
    const [loading, setLoading] = useState(false);
    const [speaking, setSpeaking] = useState(false);

    const listRef = useRef(null);
    const inputRef = useRef(null);
    const recognitionRef = useRef(null);

    const suggestedQuestions = useMemo(
        () => QUICK_QUESTIONS,
        []
    );

    /* ---------------------------
        Load Chat History
    ---------------------------- */

    useEffect(() => {
        if (!open || !user) return;

        loadHistory();
    }, [open, user]);

    /* ---------------------------
        Scroll to Bottom
    ---------------------------- */

    useEffect(() => {
        if (!open) return;

        requestAnimationFrame(() => {
            listRef.current?.scrollTo({
                top: listRef.current.scrollHeight,
                behavior: "smooth",
            });
        });
    }, [messages, open]);

    /* ---------------------------
        Cleanup Voice Recognition
    ---------------------------- */

    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
        };
    }, []);

    /* ---------------------------
        Load History
    ---------------------------- */

    const loadHistory = async () => {
        try {
            const res = await chatService.getHistory({ chatId });

            if (res.data?.messages) {
                setMessages(res.data.messages);
                setChatId(res.data.chatId || null);
            } else {
                setMessages([
                    {
                        id: crypto.randomUUID(),
                        role: "assistant",
                        content:
                            "👋 Hello! I'm your Health Assistant. Ask me anything about your health prediction.",
                    },
                ]);
            }
        } catch (error) {
            console.error(error);

            setMessages([
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content:
                        "👋 Welcome! Ask me anything about your health prediction.",
                },
            ]);
        }
    };

    /* ---------------------------
        Send Message
    ---------------------------- */

    const send = async (text) => {
        const value = text.trim();

        if (!value || loading) return;

        setLoading(true);
        setDraft("");

        const optimisticMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: value,
            createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, optimisticMessage]);

        try {
            const res = await chatService.postMessage({
                chatId,
                message: value,
            });

            if (res.data?.chatId) {
                setChatId(res.data.chatId);
            }

            const userMessage = res.data?.message?.user;
            const assistantMessage = res.data?.message?.assistant;

            setMessages((prev) => {
                const updated = prev.filter(
                    (msg) => msg.id !== optimisticMessage.id
                );

                if (userMessage) updated.push(userMessage);

                if (assistantMessage) updated.push(assistantMessage);

                return updated;
            });
        } catch (error) {
            console.error(error);

            setMessages((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content:
                        "❌ Unable to send your message. Please try again.",
                },
            ]);
        } finally {
            setLoading(false);
            inputRef.current?.focus();
        }
    };

    /* ---------------------------
        Clear Chat
    ---------------------------- */

    const clearChat = async () => {
        try {
            setLoading(true);

            await chatService.clearChat({ chatId });

            setMessages([]);
            setChatId(null);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            inputRef.current?.focus();
        }
    };

    /* ---------------------------
        Voice Input
    ---------------------------- */

    const startVoice = () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Speech Recognition is not supported.");
            return;
        }

        if (!recognitionRef.current) {
            recognitionRef.current = new SpeechRecognition();

            recognitionRef.current.lang = "en-US";
            recognitionRef.current.interimResults = false;
            recognitionRef.current.maxAlternatives = 1;

            recognitionRef.current.onstart = () =>
                setSpeaking(true);

            recognitionRef.current.onend = () =>
                setSpeaking(false);

            recognitionRef.current.onerror = () =>
                setSpeaking(false);

            recognitionRef.current.onresult = (event) => {
                const transcript =
                    event.results[0][0].transcript;

                setDraft(transcript);
            };
        }

        recognitionRef.current.start();
    };

    /* ---------------------------
        Submit Form
    ---------------------------- */

    const handleSubmit = (e) => {
        e.preventDefault();
        send(draft);
    };

    return (
        <div className="assistantRoot">

            <button
                className="assistantFab"
                aria-label="Open Health Assistant"
                onClick={() => {
                    if (!user) {
                        alert("Please login first.");
                        return;
                    }

                    setOpen((prev) => !prev);
                }}
            >
                💬
            </button>

            {open && (
                <div className="assistantPanel">

                    {/* Header */}

                    <div className="assistantHeader">

                        <div>

                            <h3>Health Assistant</h3>

                            <p>
                                Explain your prediction in simple language.
                            </p>

                        </div>

                        <div>

                            <button
                                className="assistantIconBtn"
                                onClick={clearChat}
                                disabled={loading}
                            >
                                🧹
                            </button>

                            <button
                                className="assistantIconBtn"
                                onClick={() => setOpen(false)}
                            >
                                ✖
                            </button>

                        </div>

                    </div>

                    {/* Suggestions */}

                    <div className="assistantQuickRow">

                        {suggestedQuestions.map((question) => (
                            <button
                                key={question}
                                className="assistantChip"
                                onClick={() => send(question)}
                            >
                                {question}
                            </button>
                        ))}

                    </div>

                    {/* Messages */}

                    <div
                        className="assistantMessages"
                        ref={listRef}
                    >
                        {messages.map((message) => (

                            <div
                                key={message.id}
                                className={`assistantMsg ${message.role === "assistant"
                                        ? "assistantMsgBot"
                                        : "assistantMsgUser"
                                    }`}
                            >
                                <div className="assistantBubble">
                                    {message.content}
                                </div>
                            </div>

                        ))}

                        {loading && (
                            <div className="assistantTyping">
                                Typing...
                            </div>
                        )}

                    </div>

                    {/* Composer */}

                    <form
                        className="assistantComposer"
                        onSubmit={handleSubmit}
                    >

                        <button
                            type="button"
                            className="assistantMicBtn"
                            onClick={startVoice}
                        >
                            {speaking ? "🎙️" : "🎤"}
                        </button>

                        <input
                            ref={inputRef}
                            className="assistantInput"
                            value={draft}
                            onChange={(e) =>
                                setDraft(e.target.value)
                            }
                            placeholder="Ask a health question..."
                        />

                        <button
                            className="assistantSendBtn"
                            disabled={!draft.trim() || loading}
                        >
                            ➤
                        </button>

                    </form>

                    <div className="assistantDisclaimer">
                        ⚠️ This chatbot provides general health
                        information only and is not a substitute for a
                        licensed medical professional.
                    </div>

                </div>
            )}
        </div>
    );
}