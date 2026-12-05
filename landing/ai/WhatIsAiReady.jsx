import React from 'react';
import { Bot, Inbox, Webhook, Workflow } from 'lucide-react';
import { header } from './shared.jsx';

// "What is AI-ready pool service software?" (#what-is-ai-ready, dark): the definition, then four pillars,
// each a link to its section once that section is published. On /ai-and-automations until 2026-12-05,
// when the owner's brief took it off the page; kept here, not rendered. Styles: ai.css ("Definition + pillars").

// [icon, tag, title, text, the section it links to]
const PILLARS = [
  [Workflow, 'No-code', 'Automatic follow-ups', 'Texts, emails and alerts go out on their own, with waits, conditions and quiet hours.', '#automations'],
  [Bot, 'MCP server', 'Your AI, connected', 'Your AI is handed the Poolnautics blueprint, so there’s nothing to teach it.', '#connect-ai'],
  [Inbox, 'Forms + ads', 'Leads from anywhere', 'Your lead link catches forms and ad leads, tags the source and starts the follow-up.', '#leads'],
  [Webhook, 'Signed webhooks', 'Every event streams out', 'New leads, finished visits and failed payments, sent to Zapier, n8n or your own app.', '#webhooks'],
];

/** isLinked(href): whether that pillar's section is on the page, so its card can link to it. */
export default function WhatIsAiReady({ focus = '', isLinked = () => true }) {
  return (
    <section id="what-is-ai-ready" className="section bg-mktg-page" aria-labelledby="what-is-heading">
      <div className="container">
        <div className="ai-define" data-reveal="">
          {header({
            align: 'left',
            id: 'what-is-heading',
            eyebrow: 'The short answer',
            title: 'What is AI-ready pool service software?',
            className: 'mb-0',
          })}
          <div className="ai-define-answer">
            <p className="ai-define-lead">
              Software your AI assistant can safely work inside. It reads your business data, sends every event to
              your other tools, and runs your follow-ups on its own.
            </p>
          </div>
        </div>
        <ul className="ai-pillars" data-reveal="">
          {PILLARS.map(([Icon, tag, title, text, href]) => {
            const body = (
              <>
                <span className="ai-pillar-top">
                  <span className="ai-pillar-icon"><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                  <span className="ai-pillar-tag">{tag}</span>
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </>
            );
            return (
              <li key={title}>
                {isLinked(href)
                  ? <a href={href} className={`ai-pillar ${focus}`}>{body}</a>
                  : <div className="ai-pillar">{body}</div>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
