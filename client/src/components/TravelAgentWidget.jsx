import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client';
import './TravelAgentWidget.css';

const starters = [
  'Plan a 3-day Jaipur trip under Rs 15,000',
  'Find the best way from Delhi to Manali',
  'Suggest hotels near Baga Beach Goa',
];

const welcome = {
  role: 'assistant',
  content: 'Hi, I am your AI travel agent. Ask about routes, hotels, budgets, weather, food, or itinerary ideas.',
  quickTips: ['Tell me your city, dates, budget, and travel style for sharper answers.'],
};

export default function TravelAgentWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([welcome]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    function openAgent() {
      setOpen(true);
      requestAnimationFrame(() => inputRef.current?.focus());
    }

    window.addEventListener('open-travel-agent', openAgent);
    return () => window.removeEventListener('open-travel-agent', openAgent);
  }, []);

  const history = useMemo(
    () => messages.map((message) => ({ role: message.role, content: message.content })),
    [messages]
  );

  async function ask(question) {
    const cleanQuestion = question.trim();
    if (!cleanQuestion || loading) return;

    const userMessage = { role: 'user', content: cleanQuestion };
    setMessages((current) => [...current, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const result = await api.askTravelAgent({ question: cleanQuestion, history });
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: result.answer,
          quickTips: result.quickTips || [],
          nextQuestions: result.nextQuestions || [],
          confidenceNote: result.confidenceNote,
        },
      ]);
    } catch (err) {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: err.message || 'I could not answer right now. Please try again.',
          quickTips: ['Check that the backend is running and Gemini is configured.'],
          failed: true,
        },
      ]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  function submit(event) {
    event.preventDefault();
    ask(input);
  }

  if (!open) return null;

  return (
    <div className="travel-agent open" role="presentation">
      <button className="agent-backdrop" type="button" onClick={() => setOpen(false)} aria-label="Close AI travel agent" />
        <section className="agent-window" aria-label="AI travel agent chat">
          <header className="agent-window-head">
            <div>
              <span>AI Travel Agent</span>
              <strong>Bharat Yatra Assistant</strong>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close AI travel agent">
              x
            </button>
          </header>

          <div className="agent-thread">
            {messages.map((message, index) => (
              <article className={`agent-bubble ${message.role} ${message.failed ? 'failed' : ''}`} key={`${message.role}-${index}`}>
                <p>{message.content}</p>

                {message.quickTips?.length > 0 && (
                  <ul>
                    {message.quickTips.map((tip) => <li key={tip}>{tip}</li>)}
                  </ul>
                )}

                {message.confidenceNote && <small>{message.confidenceNote}</small>}

                {message.nextQuestions?.length > 0 && (
                  <div className="agent-followups">
                    {message.nextQuestions.map((question) => (
                      <button type="button" key={question} onClick={() => ask(question)} disabled={loading}>
                        {question}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}

            {loading && (
              <article className="agent-bubble assistant">
                <p>Checking the best travel guidance...</p>
                <div className="typing-dots" aria-hidden="true"><span /><span /><span /></div>
              </article>
            )}
          </div>

          {messages.length === 1 && (
            <div className="agent-starters" aria-label="Suggested travel questions">
              {starters.map((prompt) => (
                <button type="button" key={prompt} onClick={() => ask(prompt)} disabled={loading}>
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form className="agent-compose" onSubmit={submit}>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about your trip..."
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send travel question">
              -&gt;
            </button>
          </form>
        </section>
    </div>
  );
}
