import React from 'react';
import '../landing/landing.css';
import '../landing/giveaway/giveaway.css';
import LegalPage, { Section } from '../components/legal/LegalPage.jsx';
import GiveawayTop from '../landing/giveaway/GiveawayTop.jsx';
import { BRACKETS } from '../pricingPlans.js';
import {
  BATCH_SIZE, GIVEAWAY_PATH, GIVEAWAY_STARTS, MAX_ENTRIES, MAX_WINNERS, NEW_ACCOUNT_DAYS, ORIGIN,
  PRIZE_CAP_CUSTOMERS, PRIZE_CAP_MONTHLY, PRIZE_MAX_VALUE, PRIZE_MONTHS, PRIZE_VALUE,
} from '../landing/giveaway/giveawayMeta.js';

// /giveaway/rules: the giveaway's official rules, in the legal pages' layout (components/legal/
// LegalPage.jsx) under the giveaway's own header row. Drafted by Claude (2026-12-21) from the page's
// FAQ, the server's behaviour (server/giveaway.js) and the owner's answers: legal US residents 18+, the
// monthly credit capped at the 251–500 Vision price, ten winners. For counsel to review. The numbers come
// from giveawayMeta.js and pricingPlans.js, and logic.test.mjs pins them, so a price change can't
// quietly change the rules. Pre-rendered (entry-server.jsx).

const n = (v) => v.toLocaleString('en-US');
const usd = (v) => `$${n(v)}`;
const PAGE = `${ORIGIN.replace('https://', '')}${GIVEAWAY_PATH}`;
const LINK = { color: 'var(--brand-blue-deep)' };

const TOC = [
  { id: 'giveaway', title: 'The giveaway' },
  { id: 'eligibility', title: 'Who can enter' },
  { id: 'period', title: 'When it runs' },
  { id: 'enter', title: 'How to enter' },
  { id: 'drawings', title: 'The drawings and odds' },
  { id: 'prize', title: 'The prize' },
  { id: 'winners', title: 'Winners' },
  { id: 'information', title: 'Your information' },
  { id: 'conditions', title: 'General conditions' },
  { id: 'disputes', title: 'Disputes' },
  { id: 'contact', title: 'Winners list and contact' },
];

export default function GiveawayRulesPage() {
  return (
    <div className="gw-rules">
      <div className="container">
        <GiveawayTop tone="light" />
      </div>
      <LegalPage
        title="Official rules"
        meta={[['Starts', GIVEAWAY_STARTS], ['Ends', `With the ${MAX_WINNERS}th winner`], ['Sponsor', 'Poolnautics LLC']]}
        intro={<>The official rules of the Poolnautics giveaway at <a href={GIVEAWAY_PATH} style={LINK}>{PAGE}</a>. By entering, you agree to them.</>}
        toc={TOC}
      >
        <Section id="giveaway" title="1. The giveaway">
          <p>NO PURCHASE OR PAYMENT OF ANY KIND IS NECESSARY TO ENTER OR WIN, AND A PURCHASE WILL NOT IMPROVE YOUR CHANCES OF WINNING. VOID WHERE PROHIBITED.</p>
          <p>The Poolnautics Giveaway (the “Giveaway”) is run by Poolnautics LLC, a Florida limited liability company, 212 48th St N, St. Petersburg, FL 33713 (“Sponsor”). For every {BATCH_SIZE} entries, one entering company wins {PRIZE_MONTHS} months of Poolnautics’ Vision plan, up to {MAX_WINNERS} winners in all. The Giveaway is subject to all applicable federal, state and local laws.</p>
        </Section>

        <Section id="eligibility" title="2. Who can enter">
          <p>To enter, you must be:</p>
          <ul>
            <li>a legal resident of one of the 50 United States or the District of Columbia;</li>
            <li>18 or older (or the age of majority where you live, if that’s older) when you enter; and</li>
            <li>entering for a pool service business that operates in the United States (your “Company”), with the authority to enter and to accept the prize for it.</li>
          </ul>
          <p>Your Company must be new to Poolnautics. On the day you enter, it must have no Poolnautics account, or an account opened {NEW_ACCOUNT_DAYS} days ago or less. A Company that enters first and opens an account later stays eligible.</p>
          <p>Sponsor’s owners, employees and contractors, their immediate families (spouses, parents, siblings and children) and the people living in their households can’t enter, and neither can a Company owned by any of them.</p>
        </Section>

        <Section id="period" title="3. When it runs">
          <p>The Giveaway starts on {GIVEAWAY_STARTS}, when the entry form opens at {PAGE}, and ends when Sponsor has received {n(MAX_ENTRIES)} entries, which is the {MAX_WINNERS}th drawing. No entries are accepted after that.</p>
          <p>Sponsor may end the Giveaway sooner by posting an end date on the Giveaway page at least 14 days ahead. If it does, a final drawing is held among all the eligible entries received by that date that haven’t won.</p>
        </Section>

        <Section id="enter" title="4. How to enter">
          <p>Go to {PAGE}, select Enter to win, and submit your work email address and your Company’s name. Your entry counts once it’s saved and the page confirms it, and Sponsor emails you a receipt.</p>
          <ul>
            <li><strong>One entry per Company, and one per email address.</strong> If a Company enters more than once (for example, with different email addresses), only its first entry counts and Sponsor may disqualify the others.</li>
            <li>The page shows your entry’s number toward the next drawing. That number has no effect on your chances.</li>
            <li>After entering, you get a link to share. Sharing it, and answering the optional questions after you enter, don’t give you extra entries or improve your chances.</li>
            <li>Entries made by script, bot or any other automated means, and entries with false information, are void.</li>
            <li>Sponsor’s servers are the official record of when each entry arrived and how many have been received.</li>
          </ul>
          <p>You don’t have to buy anything, start a trial or open an account to enter or win.</p>
        </Section>

        <Section id="drawings" title="5. The drawings and odds">
          <p>A drawing is held each time the number of entries received reaches a multiple of {BATCH_SIZE} ({BATCH_SIZE}, {2 * BATCH_SIZE} and so on, up to {n(MAX_ENTRIES)}), normally on the same day. In each drawing, Sponsor selects one winner at random from all the eligible entries received up to then that haven’t already won. An entry that doesn’t win stays in every later drawing until it wins or the Giveaway ends. A Company can win only once.</p>
          <p>Your odds of winning a drawing depend on the number of eligible entries in it that haven’t won. In the first drawing, with {BATCH_SIZE} eligible entries, they are 1 in {BATCH_SIZE}. Because entries carry over, later drawings have more entries in them.</p>
          <p>Sponsor conducts the drawings, and its decisions on all matters relating to the Giveaway are final.</p>
        </Section>

        <Section id="prize" title="6. The prize">
          <p>Up to {MAX_WINNERS} prizes are available, one per drawing. Each is {PRIZE_MONTHS} consecutive months of the Poolnautics Vision plan for the winning Company, given as a credit to its Poolnautics account.</p>
          <ul>
            <li>Each month’s credit equals the Vision plan’s monthly price for the Company’s number of active customers, up to the price for {BRACKETS[3][0].replace('–', ' to ')} active customers ({usd(PRIZE_CAP_MONTHLY)} a month). A Company with more than {PRIZE_CAP_CUSTOMERS} active customers gets the {usd(PRIZE_CAP_MONTHLY)} credit each month and pays the rest of its Vision price as usual.</li>
            <li><strong>Approximate retail value:</strong> {usd(PRIZE_VALUE)} ({usd(BRACKETS[0][2])} a month, up to 50 active customers) to {usd(PRIZE_MAX_VALUE)} ({usd(PRIZE_CAP_MONTHLY)} a month) per prize, at Vision’s prices when the Giveaway starts. The approximate retail value of all {MAX_WINNERS} prizes together is {usd(PRIZE_VALUE * MAX_WINNERS)} to {usd(PRIZE_MAX_VALUE * MAX_WINNERS)}.</li>
            <li>The {PRIZE_MONTHS} months begin when the credit is applied to the Company’s account, after the winner is confirmed. A Company without an account opens one to receive it.</li>
            <li>The prize covers the Vision plan’s subscription price only, not any other charges or fees. If the Company’s subscription ends during the {PRIZE_MONTHS} months, the rest of the credit ends with it.</li>
            <li>The prize has no cash value and can’t be transferred, exchanged for cash or applied to another Company’s account. If the prize can’t be provided as described, Sponsor may substitute a prize of equal or greater value.</li>
            <li>The Company uses Poolnautics under the <a href="/terms" style={LINK}>Terms of Service</a>, like any other customer.</li>
          </ul>
        </Section>

        <Section id="winners" title="7. Winners">
          <p>Sponsor emails each potential winner at the email address they entered with, normally on the day of the drawing. To claim the prize, the potential winner must reply within 7 days, confirm that the Company is eligible, and give what Sponsor reasonably needs to check that and apply the prize. That can include a signed declaration of eligibility and an IRS Form W-9.</p>
          <p>If a potential winner doesn’t reply in time, isn’t eligible or doesn’t follow these rules, the prize is forfeited and Sponsor draws another winner from the same entries.</p>
          <p><strong>Taxes.</strong> Any taxes on the prize are the winner’s responsibility. Because each prize is worth $600 or more, Sponsor may issue an IRS Form 1099 for its value.</p>
          <p><strong>Publicity.</strong> Unless the law where you live doesn’t allow it, the winning Company agrees that Sponsor may show its name on the Giveaway page (as “Last winner”) and in announcements about the Giveaway, without further payment.</p>
        </Section>

        <Section id="information" title="8. Your information">
          <p>Sponsor collects what you enter (your email address, your Company’s name and your answers to the optional questions), the referral link you arrived with, your country, and a scrambled (hashed) version of your IP address, which helps spot repeated entries. It uses them to run the Giveaway: to count and confirm entries, run the drawings, check eligibility against Poolnautics accounts, contact winners and apply prizes. As the entry form says, Sponsor may also email you about the Giveaway and Poolnautics, and you can unsubscribe at any time.</p>
          <p>Entries are stored with Cloudflare, Sponsor’s hosting provider, and emails are sent through Resend. The <a href="/privacy" style={LINK}>Privacy Policy</a> explains more, including your rights.</p>
        </Section>

        <Section id="conditions" title="9. General conditions">
          <ul>
            <li>Sponsor isn’t responsible for entries that are lost, late, incomplete or not received because of a technical problem, or for errors in the Giveaway’s materials or in the count shown on the page.</li>
            <li>Sponsor may disqualify anyone who tampers with the entry process or the running of the Giveaway, enters by automated means, or breaks these rules.</li>
            <li>If fraud, a technical failure or anything else beyond Sponsor’s control harms the fairness or running of the Giveaway, Sponsor may cancel, suspend or change it, and hold a drawing among the eligible entries received before the problem.</li>
            <li>By entering, you agree to these rules and to Sponsor’s decisions. To the extent the law allows, you release Sponsor and its owners, employees and agents from liability for any loss arising from taking part in the Giveaway or from accepting or using the prize.</li>
          </ul>
        </Section>

        <Section id="disputes" title="10. Disputes">
          <p>These rules are governed by the laws of the State of Florida. Any dispute about the Giveaway will be resolved individually, without any class action, in the state or federal courts located in Florida.</p>
        </Section>

        <Section id="contact" title="11. Winners list and contact">
          <p>For the names of the winning Companies, or with a question about these rules, email <a href="mailto:contact@getpoolnautics.com" style={LINK}>contact@getpoolnautics.com</a> or write to Poolnautics LLC, 212 48th St N, St. Petersburg, FL 33713.</p>
        </Section>
      </LegalPage>
    </div>
  );
}
