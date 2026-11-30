import React from 'react';

// The three widget pages' words, from Part 4 of the owner's brief of 2026-11-29, keyed like
// landing/widget-code/embedCode.js's CALCS. works and uses: [bold lead-in, the rest]. faq: [question, answer as text
// (the FAQPage's), the answer as page markup if it links]. pro: the pool pro band's line.
//
// TODO(owner): the three pool pro lines (accuracy).

const A = ({ href, children }) => <a href={href}>{children}</a>;

export const CONTENT = {
  volume: {
    noun: 'pool volume calculator',
    faqH2: 'Questions about the pool volume widget',
    works: [
      ['Five pool shapes.', 'Rectangle, round, oval, L-shape and kidney.'],
      ['An attached spa.', 'Added to the total, with the seat allowed for.'],
      ['Gallons or liters.', 'Measurements in feet or meters. Your visitor can switch.'],
      ['Help with measuring.', 'A short guide to finding average depth.'],
    ],
    uses: [
      ['On a service page.', 'Next to your weekly service or pool opening offer.'],
      ['In a how-to post.', 'Beside any article about adding chemicals, where the reader needs gallons first.'],
      ['On your quote or contact page.', 'A customer who knows their pool size gives you a better description of the job.'],
    ],
    faq: [
      ['What pool shapes does the widget handle?', 'Rectangle, round, oval, L-shape and kidney. A visitor can also add an attached spa and have it included in the total.'],
      ['Does it work in liters and meters?', 'Yes. You choose which units it opens in, and the visitor can switch between gallons and liters, and feet and meters.'],
      ['How accurate is the result?', 'It uses the standard volume formula for each shape with the average depth the visitor enters, so it is an estimate. It is close enough for working out chemical doses.'],
      ['Is it the same calculator as the one on Poolnautics?', 'Yes. It runs the same math as our pool volume calculator, without the page around it.',
        <>Yes. It runs the same math as our <A href="/tools/pool-volume-calculator">pool volume calculator</A>, without the page around it.</>],
      ['Is the pool volume calculator widget free?', 'Yes. There is no account and no sign-up.'],
    ],
    pro: 'In Poolnautics, each customer’s pool size is saved once and used for every dose after that.',
  },
  stabilizer: {
    noun: 'pool stabilizer calculator',
    faqH2: 'Questions about the pool stabilizer widget',
    works: [
      ['How much stabilizer to add.', 'In pounds and ounces, or grams and kilograms.'],
      ['What to do when it is too high.', 'How much water to drain and replace to bring it down.'],
      ['A target the visitor chooses.', 'Up to 80 ppm.'],
      ['Gallons or liters.', 'Your visitor can switch.'],
    ],
    uses: [
      ['On a pool opening page.', 'After a refill or a lot of rain, stabilizer is the reading owners most often need to top up.'],
      ['Beside a post about chlorine that will not hold.', 'Low stabilizer is a common reason, and the reader can check the dose on the spot.'],
      ['On a page about chlorine tablets.', 'Tablets add stabilizer over time, so customers ask when theirs is too high.'],
    ],
    faq: [
      ['What does the stabilizer widget calculate?', 'The amount of granular stabilizer needed to raise a pool from its current reading to a target, based on pool size. If the reading is already above the target, it shows how much water to replace.'],
      ['Is stabilizer the same as cyanuric acid?', 'Yes. Stabilizer, conditioner and cyanuric acid (CYA) are the same thing. The widget uses all three names so visitors recognize it.'],
      ['What target level does it use?', 'The visitor sets it, up to 80 ppm. Our stabilizer guide explains the right level for different pools.',
        <>The visitor sets it, up to 80 ppm. Our <A href="/guides/pool-stabilizer-cyanuric-acid">stabilizer guide</A> explains the right level for different pools.</>],
      ['Does it work in liters and grams?', 'Yes. You choose which units it opens in, and the visitor can switch.'],
      ['Is the pool stabilizer calculator widget free?', 'Yes. There is no account and no sign-up.'],
    ],
    pro: 'Poolnautics keeps every stabilizer reading for each pool, so you can see it climbing before it becomes a problem.',
  },
  shock: {
    noun: 'pool shock calculator',
    faqH2: 'Questions about the pool shock widget',
    works: [
      ['The shock level.', "Higher stabilizer needs a higher chlorine level, and the widget sets the target from the visitor's reading."],
      ['The dose.', "In liquid chlorine or cal hypo, for the pool's size."],
      ['When not to shock.', 'Above 80 ppm of stabilizer it says to replace water first.'],
      ['Gallons or liters.', 'Your visitor can switch.'],
    ],
    uses: [
      ['On a green pool page.', 'The visitor sees how much it takes, and how much work a recovery is.'],
      ['Next to a pool opening offer.', 'Opening a pool nearly always starts with a shock.'],
      ['In a post about storms, heat waves or parties.', 'Those are the days owners ask how much to add.'],
    ],
    faq: [
      ['How does the widget decide how much shock?', 'From two numbers: pool size and stabilizer level. It finds the chlorine level needed for that stabilizer reading, then works out the dose to reach it.'],
      ['Which shock products does it cover?', 'Liquid chlorine at 12.5% and cal hypo at 65%. Those are the two we recommend for shocking.'],
      ['Why does it ask for the stabilizer level?', 'Stabilizer slows chlorine down. A dose that shocks a pool at 30 ppm of stabilizer is only half a shock at 60.'],
      ['Is it the same calculator as the one in your shock guide?', 'Yes. It runs the same math as the calculator in our guide to shocking a pool.',
        <>Yes. It runs the same math as the calculator in our <A href="/guides/how-to-shock-a-pool">guide to shocking a pool</A>.</>],
      ['Is the pool shock calculator widget free?', 'Yes. There is no account and no sign-up.'],
    ],
    pro: "Poolnautics shows each pool's size and last stabilizer reading at the stop, so the shock dose is right the first time.",
  },
};
