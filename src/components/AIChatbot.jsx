
import React, { useState, useRef, useEffect } from "react";
import "./AIChatbot.css";

function AIChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState([
        {
            sender: "ai",
            text: "Hi! 👋 Welcome to RazzStock. I'm your AI shopping assistant. How can I help you today?"
        }
    ]);
    const [isLoading, setIsLoading] = useState(false);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const sendMessage = async (event) => {
        event.preventDefault();

        const userMessage = input.trim();

        if (!userMessage || isLoading) {
            return;
        }

        setMessages((previous) => [
            ...previous,
            { sender: "user", text: userMessage }
        ]);

        setInput("");
        setIsLoading(true);

        try {
            // Change this URL if your backend uses a different address.
            const response = await fetch("http://localhost:8080/ai/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: userMessage
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || "Unable to get a response.");
            }

            setMessages((previous) => [
                ...previous,
                {
                    sender: "ai",
                    text: data.reply || "Sorry, I couldn't generate a response."
                }
            ]);
        } catch (error) {
            console.error("Chatbot error:", error);

            setMessages((previous) => [
                ...previous,
                {
                    sender: "ai",
                    text: "Sorry, I couldn't connect to the AI assistant. Please check whether the backend is running and try again."
                }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="razz-ai-container">

            {isOpen && (
                <div className="razz-ai-window">

                    <div className="razz-ai-header">
                        <div>
                            <h5>RazzStock AI</h5>
                            <small>Your shopping assistant</small>
                        </div>

                        <button
                            type="button"
                            className="razz-ai-close"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close chatbot"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="razz-ai-body">
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`razz-ai-message ${message.sender === "user" ? "user-message" : "bot-message"}`}
                            >
                                {message.text}
                            </div>
                        ))}

                        {isLoading && (
                            <div className="razz-ai-message bot-message">
                                Thinking... ⏳
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    <form className="razz-ai-input-area" onSubmit={sendMessage}>
                        <input
                            type="text"
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder="Ask me anything..."
                            aria-label="Type your message"
                            disabled={isLoading}
                        />

                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                        >
                            {isLoading ? "..." : "➤"}
                        </button>
                    </form>

                </div>
            )}

            <button
                type="button"
                className="razz-ai-toggle"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
            >
                {isOpen ? "✕" : "💬"}
            </button>

        </div>
    );
}

export default AIChatbot;

