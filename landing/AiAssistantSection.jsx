import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import SectionHeader from './SectionHeader.jsx';
import AiChat, { AiChatActivity, AiChatReply, AiChatTurn, AiChatUser } from './chat/ChatWindow.jsx';
import useChatPlayer from './chat/useChatPlayer.js';
import './technicians.css';
import './ai-assistant.css';

// "Your AI assistant" (#ai): after the day (#day) and before the FAQ, light grey (the owner's brief,
// 2026-12-07). The technician section's wrapper and list (.ta-section, .ta-inner, .ta-list: technicians.css)
// with /claude's chat window (landing/chat/ChatWindow.jsx, one copy for both pages) in its light theme,
// playing its two conversations once, the first time it's half on screen, then staying on the second one
// finished, with a Replay button (useChatPlayer.js; the owner's brief, 2026-12-07). Chat on the left, the
// four points on the right; stacked, chat first, at 900px and below. Layout and the playback states:
// ai-assistant.css.
//
// The facts behind the conversations (Poolnautics' AI connection, checked 2026-12-07): the route board is
// read and stops are moved for a few days only, going back by themselves overnight after (move_route_stops
// with `until`; temporary moves are on the Vision plan); a price change is proposed with the company's
// promised notice and a drafted customer notice, and changes nothing until an owner or admin approves it
// (propose_price_change); the assistant can't charge or refund (list_payments: "done in Poolnautics").
// Customers and technicians are the homepage's mock cast.

// Each conversation's steps, in order: a question (typed, then sent), the activity line (working, then done)
// and the reply's paragraphs (one at a time). Consecutive paragraphs are one reply.
const CONVOS = [
  {
    steps: [
      { type: 'user', text: 'Justin’s out sick Thursday. Can you cover his route?' },
      { type: 'act', doing: 'reading the route board', done: 'read the route board' },
      { type: 'para', body: <>Justin has <strong>14 stops</strong> Thursday. Going by the addresses, I’d give <strong>9 to Michael</strong> and <strong>5 to Gabriel</strong>, which keeps both under 20 for the day.</> },
      { type: 'para', body: 'Want me to move them for Thursday only?' },
      { type: 'user', text: 'Yes, do it.' },
      { type: 'act', doing: 'moving 14 stops', done: 'moved 14 stops' },
      { type: 'para', body: 'Done. They’re on Michael’s and Gabriel’s routes for Thursday, and they go back to Justin by themselves on Friday.' },
    ],
  },
  {
    steps: [
      { type: 'user', text: 'Raise everyone paying under $140 a month by $10, starting February.' },
      { type: 'act', doing: 'reading customers and prices', done: 'read customers and prices' },
      { type: 'para', body: <>That’s <strong>23 customers</strong> and <strong>$230 more a month</strong>. You promise 30 days’ notice, so it needs to go out by January 2.</> },
      { type: 'para', body: 'Want me to set it up?' },
      { type: 'user', text: 'Go ahead.' },
      { type: 'act', doing: 'preparing the price change', done: 'prepared the price change' },
      { type: 'para', body: 'It’s waiting for your approval in Poolnautics, with the customer notice drafted. No price changes until you approve it.' },
    ],
  },
];

const LABEL = 'Example: an owner asks the AI assistant to cover a sick technician’s route. It proposes how to split '
  + 'the stops and moves them after the owner approves. Then the owner asks it to raise prices for customers paying '
  + 'under $140 a month, and it prepares the change for the owner to approve.';

/** One conversation: its questions, and each answer (the activity line, then the reply's paragraphs). */
function Conversation({ steps, frame, active }) {
  // A step before its turn is laid out but invisible (it keeps its room, so nothing moves as it plays).
  const step = (i) => {
    if (!active || i >= frame.shown) return 'aa-hide';
    return frame.live ? 'aa-in' : undefined;
  };
  const parts = [];
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (s.type === 'user') {
      parts.push(<AiChatUser key={i} className={step(i)}>{s.text}</AiChatUser>);
    } else if (s.type === 'act') {
      const a = i; // the activity line's step
      const paras = [];
      while (steps[i + 1]?.type === 'para') { i += 1; paras.push([i, steps[i].body]); }
      parts.push(
        <AiChatTurn key={a}>
          <AiChatActivity className={step(a)} doing={s.doing} done={s.done} working={active && frame.working === a} />
          <AiChatReply>
            {paras.map(([j, body]) => <p key={j} className={step(j)}>{body}</p>)}
          </AiChatReply>
        </AiChatTurn>,
      );
    }
  }
  return <div className={`aa-convo${active ? '' : ' is-off'}`}>{parts}</div>;
}

function AssistantChat() {
  const [ref, frame, replay] = useChatPlayer(CONVOS);
  return (
    <>
      <AiChat
        theme="light"
        rootRef={ref}
        className={frame.live ? 'aa-chat is-live' : 'aa-chat'}
        title="Your AI assistant"
        placeholder="Ask anything about your business"
        role="img"
        aria-label={LABEL}
        typed={frame.typed}
        press={frame.press}
      >
        {/* Both conversations in one grid cell, so the window is as tall as the longer one at every width. */}
        <div className={`aa-stack${frame.out ? ' is-out' : ''}`} aria-hidden="true">
          {CONVOS.map((c, n) => <Conversation key={n} steps={c.steps} frame={frame} active={frame.conv === n} />)}
        </div>
      </AiChat>
      {/* Finished (and motion allowed): play it again. Beside the window, not in it: the window is one
          picture to screen readers (role="img"), and a button inside it would be hidden from them. */}
      {frame.canReplay && (
        <button type="button" className="aa-replay" onClick={replay} aria-label="Replay the example conversation">
          <RotateCcw size={12} strokeWidth={2.2} aria-hidden="true" />
          Replay
        </button>
      )}
    </>
  );
}

const POINTS = [
  ['The strongest models, not a bundled one', 'Use the same Claude, ChatGPT or Grok you’d pick for anything else. When a better model comes out, you have it that day.'],
  ['Ask anything, not five canned buttons', 'Draft the rate-increase letter. Find out why a route loses money. Summarize a messy customer history. If you can say it, you can ask it.'],
  ['It knows your business, not only the software', 'Your assistant is handed the structure of your company, so it answers with your real customers and numbers instead of generic advice.'],
  ['Nothing moves money without a yes', 'It can look things up, draft and prepare. Charges and refunds always wait for you.'],
];

export default function AiAssistantSection() {
  return (
    <section id="ai" className="ta-section aa-section" aria-labelledby="ai-heading">
      <div className="ta-inner">
        <SectionHeader
          eyebrow="Your AI assistant"
          id="ai-heading"
          title="Most software gives you its AI. Poolnautics works with yours."
          subtitle="Connect Claude, ChatGPT or Grok and it gets the blueprint of your business: customers, routes, invoices and trucks. Then ask it anything, in plain English."
          titleClassName="text-slate-900"
        />
        <div className="aa-grid">
          <div className="aa-chat-col"><AssistantChat /></div>
          <ul className="ta-list aa-list">
            {POINTS.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="aa-more">
          <a className="ta-link" href="/ai-and-automations">See AI and automations<ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" /></a>
        </p>
      </div>
    </section>
  );
}
