#!/usr/bin/env node
/* Share images: draws every entry in shareImages.js to public/og/<file>.png, 1200 × 630, from one template.
   npm run og                  every image
   npm run og -- pricing home  just these (shareImages.js keys)
   The template is the share-image reference's (poolnautics-share-images-v3.html, Nov 25, 2026): its CSS
   below is that file's, unchanged, with the site's Satoshi files (public/fonts/) and the Poolnautics
   wordmark (components/brandName.js, the dark-background colours, 44px tall) where it had placeholders.
   The two older images (/og/pool-service-price-increases.png, /og/how-to-raise-prices.png) were drawn
   from the same background, logo and type by hand; they aren't redrawn here.
   Each image is drawn in headless Chrome (CHROME_PATH, or the usual install locations) at 1× and stops
   the run, writing nothing for it, if a font didn't load or any text runs outside its box, the card or
   the image. Needs Node 22+ (global WebSocket). The PNGs are committed: the deploy doesn't run this. */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from 'node:net';
import { pathToFileURL } from 'node:url';
import { SHARE_IMAGES } from '../shareImages.js';
import { NAME, NAME_PATH, TM_PATH, COLORS } from '../components/brandName.js';
import { greenPoolStill } from '../landing/guides/greenPoolSvg.js';
import { CLOUDY_POOL_SVG } from '../landing/guides/cloudyPoolSvg.js';
import { MUSTARD_SVG } from '../landing/guides/mustardSvg.js';
import CpoPathCard from '../landing/guides/cpoPathCard.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Milk, ShoppingBag } from 'lucide-react';
import { PRODUCTS, dose, formatAmount, iconsHtml, stabTag } from '../landing/guides/shockMath.js';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'public/og');
export const WIDTH = 1200;
export const HEIGHT = 630;

const font = (file, weight) => `@font-face{font-family:Satoshi;src:url('${pathToFileURL(join(ROOT, 'public/fonts', file)).href}') format('woff2');font-weight:${weight};font-style:normal;font-display:block}`;

// The reference's CSS, as it is (its page styles, .cap and body padding, left out).
export const CSS = `${font('Satoshi-Regular.woff2', 400)}
${font('Satoshi-Medium.woff2', 500)}
${font('Satoshi-Bold.woff2', 700)}
html,body{margin:0;background:#08090c}
.og{-webkit-font-smoothing:antialiased}
.og{position:relative;width:1200px;height:630px;overflow:hidden;box-sizing:border-box;color:#fff;font-family:Satoshi,ui-sans-serif,system-ui,sans-serif;background:radial-gradient(900px 560px at 80% 34%,rgba(46,133,255,.30),rgba(46,133,255,0) 70%),#08090c}
.og *{box-sizing:border-box}
.og-logo{position:absolute;left:76px;top:60px;height:44px;display:flex;align-items:center;font-size:40px;font-weight:500;letter-spacing:-.02em;color:#fff}
.og-copy{position:absolute;left:76px;top:0;bottom:0;width:540px;display:flex;flex-direction:column;justify-content:center;padding-top:44px}
.og-h{margin:0;font-size:66px;line-height:1.08;font-weight:700;letter-spacing:-.03em;text-wrap:balance;color:#fff}
.og.is-long .og-h{font-size:54px;line-height:1.1}
.og.is-lines .og-h,.og.is-lines .og-s{white-space:pre-line;text-wrap:wrap}
.og.is-lines .og-h{font-size:52px;line-height:1.1}
.og-card .og-fimg{display:block;flex:none}
.og-s{margin:26px 0 0;font-size:30px;line-height:1.42;font-weight:400;color:#a5b1c2;text-wrap:balance}
.og.is-text .og-copy{width:960px}
.og.is-text .og-h{font-size:84px;line-height:1.05}
.og.is-text .og-s{font-size:32px}
.og-label{margin:0 0 24px;font-size:22px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#94a3b8}
.og-card{position:absolute;right:76px;top:50%;transform:translateY(-44%);width:468px;padding:38px 42px 36px;border-radius:28px;background:#fff;box-shadow:0 40px 90px rgba(0,0,0,.5);color:#0e1117;font-variant-numeric:tabular-nums}
.og-card span{display:block}
.og-k{margin-bottom:8px;font-size:24px;font-weight:600;color:#56657f}
.og-n{margin:6px 0 12px;font-size:66px;line-height:1.05;font-weight:700;letter-spacing:-.03em;white-space:nowrap}
.og-n.is-mid{font-size:54px}
.og-sub{font-size:25px;line-height:1.38;font-weight:500;color:#56657f}
.og-card .og-f{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:24px;padding-top:22px;border-top:2px solid #e3e8f0;font-size:22px;font-weight:600;white-space:nowrap}
.og-card .og-row{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:16px 0;border-top:2px solid #edf1f6;font-size:28px;line-height:1.25;font-weight:500}
.og-card > .og-row:first-child,.og-k + .og-row{border-top:0}
.og-row small{display:block;margin-top:3px;font-size:21px;font-weight:500;color:#56657f}
.og-row b{font-weight:700;white-space:nowrap}
.og-card .og-l{display:flex;align-items:center;gap:16px;min-width:0}
.og-chip,.og-tick{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:11px;font-style:normal}
.og-chip{background:#eef1f5;font-size:19px;font-weight:700;color:#0e1117}
.og-tick{background:rgba(16,185,129,.12);color:#10b981}
.og-tick svg{display:block;width:20px;height:20px}
.og-card .og-pill{display:inline-block;padding:5px 14px;border-radius:999px;background:rgba(16,185,129,.12);font-size:21px;font-weight:700;color:#0c855d;white-space:nowrap}
.og-bar{height:12px;margin-top:20px;border-radius:6px;background:#e9edf3;overflow:hidden}
.og-bar i{display:block;height:100%;border-radius:6px;background:#2e85ff}
.og-bar.is-green i{background:#10b981}
.og-btn{margin-top:24px;padding:14px 0;border-radius:14px;background:#0e1117;text-align:center;font-size:23px;font-weight:600;color:#fff}
.og-who{margin:0 6px 8px;font-size:16px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#56657f}
.og-who.is-r{text-align:right}
.og-bub{width:fit-content;max-width:100%;padding:16px 20px;border-radius:22px;font-size:26px;line-height:1.35;font-weight:500}
.og-bub.is-you{margin:0 0 20px auto;border-bottom-right-radius:8px;background:#0e1117;color:#fff}
.og-bub.is-ai{border-bottom-left-radius:8px;background:#f1f4f8;color:#0e1117}
.og.is-big{background:radial-gradient(760px 520px at 66% 50%,rgba(46,133,255,.26),rgba(46,133,255,0) 70%),#0b0f1a}
.og.is-big .og-logo{top:86px}
.og.is-big .og-logo svg{width:228px;height:auto}
.og.is-big .og-copy{top:250px;bottom:auto;width:600px;justify-content:flex-start;padding-top:12px}
.og.is-big .og-h{font-size:78px;line-height:1.02;white-space:pre-line;text-wrap:wrap}
.og.is-big .og-s{margin-top:36px;font-size:31px;color:#9aa5bb}
.og.is-big .og-card{width:430px;padding:30px 32px 28px;transform:translateY(-50%)}
.og-card .og-vp{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:6px 0 16px}
.og-card .og-vp > span:first-child{display:flex;align-items:baseline}
.og-vp b{font-size:60px;line-height:1;font-weight:700;letter-spacing:-.03em}
.og-vp small{margin-left:8px;font-size:22px;font-weight:500;color:#7c8aa3}
.og-chart{display:block;padding:10px 10px 4px;border:1px solid rgba(14,19,34,.06);border-radius:14px;background:#f6f8fb}
.og-chart svg{display:block;width:100%;height:auto}
.og-note{margin-top:18px;font-size:22px;font-weight:600;color:#0e1117}
.og.is-pool .og-copy{top:238px}
.og.is-pool .og-h{font-size:82px}
.og.is-pool .og-s{margin-top:34px;font-size:30px;line-height:1.38;white-space:pre-line;text-wrap:wrap}
.og-pool-glow{position:absolute;left:700px;top:40px;width:540px;height:550px;border-radius:50%;background:radial-gradient(closest-side,rgba(74,138,52,.32),rgba(74,138,52,0))}
.og-pool{position:absolute;left:800px;top:61px;width:340px;height:508px;filter:drop-shadow(0 34px 40px rgba(0,0,0,.62)) drop-shadow(0 8px 14px rgba(0,0,0,.35))}
.og-pool svg{display:block;width:100%;height:100%;overflow:visible}
.og.is-cloudy .og-h{font-size:80px}
.og.is-cloudy .og-pool{left:806px}
.og.is-cloudy .og-pool-glow{left:706px;background:radial-gradient(closest-side,rgba(160,210,225,.24),rgba(160,210,225,0))}
.og.is-mustard .og-copy{top:250px}
.og.is-mustard .og-h{font-size:66px}
.og.is-mustard .og-pool{left:742px;top:95px;width:402px;height:440px}
.og.is-mustard .og-pool-glow{left:643px;top:70px;width:600px;height:490px;background:radial-gradient(closest-side,rgba(203,184,94,.2),rgba(203,184,94,0))}
.og.is-cpo .og-copy{top:244px;width:600px}
.og.is-cpo .og-h{font-size:72px;line-height:1.04}
.og.is-cpo .og-s{margin-top:32px;font-size:30px;line-height:1.38;white-space:pre-line;text-wrap:wrap}
.og-cpo{position:absolute;left:690px;top:50%;width:440px;transform:translateY(-50%);filter:drop-shadow(0 36px 44px rgba(0,0,0,.62)) drop-shadow(0 8px 14px rgba(0,0,0,.35))}
.og-cpo .cpo-card{max-width:none;box-shadow:none;font-family:Satoshi,ui-sans-serif,system-ui,sans-serif}
.og.is-calc .og-copy{top:232px;width:540px}
.og.is-calc .og-h{font-size:80px}
.og.is-calc .og-s{margin-top:34px;font-size:30px;line-height:1.38;white-space:pre-line;text-wrap:wrap}
.og-calc{position:absolute;right:76px;top:50%;width:480px;transform:translateY(-50%);filter:drop-shadow(0 36px 44px rgba(0,0,0,.6)) drop-shadow(0 8px 14px rgba(0,0,0,.35))}
.og-calc .shk{max-width:none;box-shadow:none}
.og-kit-glow{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(231,133,137,.34),rgba(231,133,137,0))}
.og-lid{position:absolute;z-index:2;height:30px;border-radius:11px;background:linear-gradient(180deg,#1a2236,#0e1322);box-shadow:0 5px 12px -5px rgba(0,0,0,.6)}
.og-case{position:absolute;padding:34px 13px 26px;border:1px solid rgba(14,19,34,.16);border-radius:13px 13px 18px 18px;background:linear-gradient(100deg,rgba(255,255,255,.98),rgba(232,239,248,.9) 55%,rgba(214,225,238,.95));box-shadow:0 30px 50px -24px rgba(0,0,0,.6)}
.og-case:after{content:"";position:absolute;left:5px;right:5px;bottom:13px;height:1px;background:rgba(14,19,34,.12)}
.og-face{padding:13px 20px 20px;border-radius:8px;background:#16181f}
.og-ph{display:block;height:26px;margin-bottom:10px;text-align:center;font-size:20px;line-height:26px;font-weight:500;color:#e9ecf2}
.og-sws{display:grid;gap:9px}
.og-sw{display:grid;place-items:center;height:55px;border-radius:3px;font-size:19px;font-weight:500;color:rgba(52,20,30,.88);font-variant-numeric:tabular-nums}
.og-ring{position:absolute;z-index:3;border:3px solid #fff;border-radius:8px}
.og-line{position:absolute;height:2px;background:rgba(255,255,255,.45)}
.og-tag{position:absolute;transform:translateY(-50%);padding:8px 16px;border-radius:999px;font-size:19px;line-height:1.2;font-weight:700;color:#fff;white-space:nowrap}
.og-tag.is-red{background:rgb(220,38,38)}
.og-tag.is-green{background:#10b981}
.og.is-light{background:#f6f8fb;color:#0e1322}
.og.is-light .og-logo{left:76px;top:64px;height:34px}
.og.is-light .og-copy{top:0;bottom:0;width:470px;justify-content:center;padding-top:0}
.og.is-light .og-h{font-size:84px;line-height:1.02;letter-spacing:-.02em;color:#0e1322}
.og.is-light .og-s{margin-top:28px;font-size:34px;line-height:1.3;color:#4a5470}
.og-url{position:absolute;left:76px;bottom:64px;font-size:22px;line-height:1.3;font-weight:500;color:#4a5470}
.og.is-light .og-card{right:76px;width:570px;padding:36px 34px 28px;border:1px solid rgba(14,19,34,.12);border-radius:24px;box-shadow:0 34px 70px -34px rgba(14,19,34,.3),0 2px 6px rgba(14,19,34,.04);transform:translateY(-50%);color:#0e1322}
.og-lk{font-size:19px;line-height:1.3;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#7c8aa3}
.og-card .og-lv{display:flex;align-items:baseline;gap:12px;margin:12px 0 22px;white-space:nowrap}
.og-lv b{font-size:104px;line-height:1;font-weight:700;letter-spacing:-.035em}
.og-lv small{font-size:40px;font-weight:600;color:#4a5470}
.og-card .og-lr{display:flex;justify-content:space-between;gap:16px;padding:16px 0;border-top:1px solid #e3e8f0;font-size:23px;line-height:1.3;color:#4a5470;white-space:nowrap}
.og-lr b{font-weight:600;color:#0e1322}
.og.is-light.is-out{background:#f8fafc}
.og.is-out .og-copy{width:540px}
.og.is-out .og-h{font-size:66px;line-height:1.06;letter-spacing:-.025em}
.og.is-out .og-s{margin-top:24px;font-size:36px;line-height:1.25;color:#7c8aa3}
.og.is-out .og-card{width:470px;padding:34px 36px 30px;border-color:rgba(14,19,34,.1)}
.og-ok{font-size:18px;line-height:1.3;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#7c8aa3}
.og-card .og-ov{display:flex;align-items:baseline;gap:18px;margin:8px 0 0;white-space:nowrap}
.og-ov b{font-size:118px;line-height:1;font-weight:700;letter-spacing:-.045em}
.og-ov b small{margin-left:2px;font-size:50px;font-weight:600;letter-spacing:-.01em;color:#4a5470}
.og-card .og-ov > span{font-size:22px;line-height:1.3;color:#4a5470}
.og-card .og-obar{display:grid;grid-template-columns:repeat(10,1fr);gap:8px;margin-top:22px}
.og-obar i{display:block;height:20px;border-radius:5px;background:#e3e8ef}
.og-obar i.is-on{background:rgb(11,18,32)}
.og-card .og-okey{display:flex;gap:26px;margin-top:14px;font-size:17px;line-height:1.3;color:#4a5470}
.og-card .og-okey > span{display:flex;align-items:center;gap:9px}
.og-okey i{width:13px;height:13px;border-radius:4px;background:#e3e8ef}
.og-okey i.is-on{background:rgb(11,18,32)}
.og-card .og-orows{margin-top:20px;border-bottom:1px solid #e3e8f0}
.og-card .og-orow{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #e3e8f0;font-size:20px;line-height:1.3;color:#4a5470;white-space:nowrap}
.og-orow i{flex:none;width:10px;height:10px;border-radius:50%;background:rgb(220,38,38)}
.og-orow i.is-ok{background:rgb(16,185,129)}
.og-card .og-orow > span{flex:1}
.og-orow b{font-weight:600;color:#0e1322}
.og.is-lvl .og-copy{width:540px}
.og.is-lvl .og-h{font-size:68px;line-height:1.06;letter-spacing:-.02em}
.og.is-lvl .og-s{margin-top:26px;font-size:32px;line-height:1.3;color:#4a5470}
.og.is-lvl .og-card{width:470px;padding:36px 38px 32px}
.og-card .og-lvv{display:flex;align-items:baseline;gap:14px;margin:6px 0 0;white-space:nowrap}
.og-lvv b{font-size:150px;line-height:.95;font-weight:700;letter-spacing:-.04em}
.og-lvv small{font-size:54px;font-weight:600;letter-spacing:-.01em;color:#4a5470}
.og-card .og-lvs{margin-top:10px;font-size:26px;line-height:1.3;color:#4a5470}
.og-card .og-lvc{margin-top:24px;border-bottom:1px solid #e3e8f0}
.og-card .og-lvr{display:flex;justify-content:space-between;gap:16px;padding:12px 16px;border-top:1px solid #e3e8f0;font-size:24px;line-height:1.3;color:#4a5470;white-space:nowrap;font-variant-numeric:tabular-nums}
.og-card .og-lvr.is-on{background:rgba(16,185,129,.1);box-shadow:inset 5px 0 0 rgb(16,185,129);color:#0e1322}
.og-lvr b{font-weight:600;color:#0e1322}
.og.is-light.is-pools{background:#f8fafc}
.og.is-pools .og-logo{left:60px;top:60px}
.og.is-pools .og-url{left:60px;bottom:60px}
.og.is-pools .og-copy{left:60px;width:560px}
.og.is-pools .og-h{font-size:76px;line-height:1.04;letter-spacing:-.03em;white-space:pre-line;text-wrap:wrap}
.og.is-pools .og-s{margin-top:24px;font-size:38px;line-height:1.25;color:#7c8aa3}
.og.is-pools .og-card{right:60px;width:500px;padding:36px 38px 34px;border-color:rgba(14,19,34,.1);border-radius:24px}
.og-card .og-pk{font-size:15px;line-height:1.3;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#7c8aa3;white-space:nowrap}
.og-card .og-psame{margin-top:14px;font-size:27px;line-height:1.35;font-weight:700;letter-spacing:-.01em;color:#0e1322;white-space:nowrap}
.og-card .og-psame b{display:inline-block;padding:0 11px;border-radius:10px;background:#f1f4f8;font-weight:700}
.og-card .og-fpool{margin-top:28px}
.og-card .og-fpool + .og-fpool{margin-top:26px;padding-top:26px;border-top:2px solid #e3e8f0}
.og-card .og-ptop{display:flex;align-items:center;justify-content:space-between;gap:16px}
.og-card .og-ptop b{font-size:24px;line-height:1.3;font-weight:700;color:#0e1322}
.og-card .og-ppill{padding:6px 16px;border-radius:999px;background:rgba(16,185,129,.14);font-size:19px;line-height:1.3;font-weight:600;color:rgb(4,120,87);white-space:nowrap}
.og-card .og-fpool.is-bad .og-ppill{background:rgba(220,38,38,.1);color:rgb(185,28,28)}
.og-card .og-pbar{display:grid;gap:4px;height:26px;margin-top:16px}
.og-pbar i{display:block;height:100%;border-radius:8px;background:rgb(16,185,129)}
.og-pbar.is-split i{border-radius:6px}
.og-pbar i.is-used{background:rgb(220,38,38)}
.og-card .og-pread{display:flex;justify-content:space-between;gap:16px;margin-top:14px;font-size:21px;line-height:1.3;color:#4a5470;white-space:nowrap}
.og-card .og-pread > span{display:flex;align-items:center;gap:10px}
.og-pread i{width:14px;height:14px;border-radius:4px;background:rgb(16,185,129)}
.og-pread i.is-total{background:rgb(11,18,32)}
.og-pread b{font-weight:700;color:#0e1322}
.og.is-light.is-myth{background:#f8fafc}
.og.is-myth .og-logo{left:60px;top:60px}
.og.is-myth .og-url{left:60px;bottom:60px}
.og.is-myth .og-copy{left:60px;width:560px}
.og.is-myth .og-h{font-size:70px;line-height:1.04;letter-spacing:-.03em;white-space:pre-line;text-wrap:wrap}
.og.is-myth .og-s{margin-top:24px;font-size:38px;line-height:1.25;color:#7c8aa3}
.og.is-myth .og-card{right:60px;width:500px;padding:36px 36px 36px;border-color:rgba(14,19,34,.1);border-radius:24px}
.og-card .og-mk{margin-bottom:20px;font-size:16px;line-height:1.3;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#7c8aa3;white-space:nowrap}
.og-card .og-mbox{padding:24px 26px;border:1px solid #e3e8ef;border-radius:18px;background:#f6f8fb}
.og-card .og-mbox + .og-mbox{margin-top:14px}
.og-card .og-mbox.is-truth{border-color:rgba(16,185,129,.4);background:rgba(16,185,129,.06)}
.og-card .og-mlab{display:flex;align-items:center;gap:12px;font-size:16px;line-height:1.3;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#56657f;white-space:nowrap}
.og-card .is-truth .og-mlab{color:rgb(4,120,87)}
.og-mlab i{display:grid;place-items:center;flex:none;width:26px;height:26px;border-radius:50%;background:#94a3b8;font-style:normal;font-size:17px;line-height:1;font-weight:700;letter-spacing:0;color:#fff}
.is-truth .og-mlab i{background:rgb(16,185,129);font-size:15px}
.og-card .og-mval{margin-top:12px;font-size:31px;line-height:1.3;font-weight:700;letter-spacing:-.01em;color:#0e1322;white-space:nowrap}
.og-card .og-mbox:not(.is-truth) .og-mval{color:#7c8aa3;text-decoration:line-through;text-decoration-color:rgb(220,38,38);text-decoration-thickness:3px}
.og.is-wg{background:#fff;color:#0b1220}
.og.is-wg .og-logo{left:60px;top:60px}
.og.is-wg .og-copy{left:60px;top:0;bottom:0;width:530px;justify-content:center;padding-top:30px}
.og.is-wg .og-h{font-size:66px;line-height:1.05;letter-spacing:-.03em;color:#0b1220}
.og.is-wg .og-s{margin-top:24px;font-size:32px;line-height:1.3;color:#5b6680}
.og.is-wg .og-card{right:60px;width:500px;padding:30px 32px 30px;border:1px solid rgba(14,19,34,.12);border-radius:22px;transform:translateY(-50%);box-shadow:0 30px 60px -28px rgba(14,19,34,.28),0 4px 14px rgba(14,19,34,.06);color:#0b1220}
.og-card .og-wt{font-size:24px;line-height:1.3;font-weight:700;letter-spacing:-.01em}
.og-card .og-wtabs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:16px;padding:4px;border:1px solid #cfd6e2;border-radius:12px;background:#f1f4f8}
.og-card .og-wtabs span{padding:9px 0;border-radius:8px;text-align:center;font-size:14px;font-weight:500;color:#5b6680}
.og-card .og-wtabs span:first-child{background:#2e85ff;color:#fff}
.og-card .og-wf{display:grid;gap:12px;margin-top:16px}
.og-card .og-wf.is-2{grid-template-columns:1fr 1fr}
.og-card .og-wf > span{display:flex;flex-direction:column;gap:6px;min-width:0}
.og-card .og-wf small{font-size:15px;font-weight:500;color:#0b1220}
.og-card .og-wf > span > span{display:flex;align-items:center;justify-content:space-between;height:50px;padding:0 16px;border:1px solid #cfd6e2;border-radius:11px;font-size:19px;font-weight:500}
.og-card .og-wf em{font-style:normal;font-size:16px;color:#5b6680}
.og-card .og-wr{margin-top:18px;padding:18px 20px;border:1px solid #cde0ff;border-radius:14px;background:#eff5ff}
.og-card .og-wr > small{font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#5b6680}
.og-card .og-wn{display:flex;align-items:baseline;gap:8px;margin-top:4px;white-space:nowrap}
.og-wn b{font-size:46px;line-height:1.1;font-weight:700;letter-spacing:-.02em}
.og-wn i{margin-right:6px;font-style:normal;font-size:20px;font-weight:500;color:#5b6680}
.og-card .og-wl{margin-top:2px;font-size:16px;color:#5b6680}
.og-card .og-wrow{display:flex;justify-content:space-between;gap:12px;margin-top:10px;padding-top:10px;border-top:1px solid #cde0ff;font-size:16px;color:#5b6680;white-space:nowrap}
.og-wrow b{font-weight:700;color:#0b1220}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The wordmark, 44px tall (about 238px wide), in the dark-background file's colours.
export const LOGO_LIGHT = `<svg viewBox="${NAME.x} ${NAME.y} ${NAME.w} ${NAME.h}" width="${(NAME.w * 34 / NAME.h).toFixed(2)}" height="34" aria-hidden="true" style="display:block"><path d="${NAME_PATH}" fill="${COLORS.light.name}"/><path d="${TM_PATH}" fill="${COLORS.light.tm}"/></svg>`;
export const LOGO = `<svg viewBox="${NAME.x} ${NAME.y} ${NAME.w} ${NAME.h}" width="${(NAME.w * 44 / NAME.h).toFixed(2)}" height="44" aria-hidden="true" style="display:block"><path d="${NAME_PATH}" fill="${COLORS.dark.name}"/><path d="${TM_PATH}" fill="${COLORS.dark.tm}"/></svg>`;
const TICK = '<i class="og-tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>';

const end = (p) => (p.b ? `<b>${esc(p.b)}</b>` : p.pill ? `<span class="og-pill">${esc(p.pill)}</span>` : '');
function row({ icon, text, small, ...rest }) {
  const words = `<span>${esc(text)}${small ? `<small>${esc(small)}</small>` : ''}</span>`;
  const lead = icon === 'tick' ? TICK : icon != null ? `<i class="og-chip">${esc(icon)}</i>` : '';
  return `<div class="og-row">${lead ? `<span class="og-l">${lead}${words}</span>` : words}${end(rest)}</div>`;
}
// A footer side can be an image file instead (QUICKBOOKS_LOGO: Intuit's logo, unaltered, its own proportions).
const footSide = (s) => (typeof s === 'string' ? `<span>${esc(s)}</span>` : s.img ? `<img class="og-fimg" src="${pathToFileURL(join(ROOT, s.img.file)).href}" width="${s.img.w}" height="${s.img.h}" alt="">` : end(s));
function part(p) {
  if ('k' in p) return `<span class="og-k">${esc(p.k)}</span>`;
  if ('row' in p) return row(p.row);
  if ('n' in p) return `<span class="og-n${p.mid ? ' is-mid' : ''}">${esc(p.n)}</span>`;
  if ('sub' in p) return `<span class="og-sub">${esc(p.sub)}</span>`;
  if ('bar' in p) return `<span class="og-bar${p.green ? ' is-green' : ''}"><i style="width:${p.bar}%"></i></span>`;
  if ('foot' in p) return `<span class="og-f">${p.foot.map(footSide).join('')}</span>`;
  if ('btn' in p) return `<span class="og-btn">${esc(p.btn)}</span>`;
  if ('who' in p) return `<span class="og-who${p.right ? ' is-r' : ''}">${esc(p.who)}</span>`;
  if ('bubble' in p) return `<span class="og-bub is-${p.from}">${esc(p.bubble)}</span>`;
  if ('valuePill' in p) { const [n, unit, pill] = p.valuePill; return `<span class="og-vp"><span><b>${esc(n)}</b><small>${esc(unit)}</small></span><span class="og-pill">${esc(pill)}</span></span>`; }
  if ('phWeek' in p) return `<span class="og-chart">${phWeekSvg()}</span>`;
  if ('note' in p) return `<span class="og-note">${esc(p.note)}</span>`;
  throw new Error(`share-images: unknown card part ${JSON.stringify(p)}`);
}

/** A pH test kit (the /guides/pool-ph image): the page's hero kit drawn larger, its swatches top to bottom, a
 *  white ring round a group of rows and pill tags beside rows. Every piece is placed on the image itself
 *  (not inside the kit), so the overflow check below sees no box spilling out of another. kit: { x, swatches:
 *  [{ v, c }], ring: [first, last], tags: [{ at (row, or half rows for a group), label, tone: 'red' | 'green' }] } */
function kitHtml(kit) {
  const W = 214, SW = 55, GAP = 9, LID = 13; // case width, swatch height and gap, lid above the case
  const H = LID + 1 + 34 + 13 + 36 + kit.swatches.length * SW + (kit.swatches.length - 1) * GAP + 20 + 26 + 1;
  const top = Math.round((HEIGHT - H) / 2);
  const x = kit.x;
  const swTop = top + LID + 1 + 34 + 13 + 36; // first swatch
  const swLeft = x + 1 + 13 + 20, swW = W - 2 - 26 - 40;
  const rowMid = (r) => swTop + r * (SW + GAP) + SW / 2;
  const px = (n) => `${Math.round(n * 10) / 10}px`;
  const box = (l, t, w, h) => `left:${px(l)};top:${px(t)};width:${px(w)};height:${px(h)}`;
  const sws = kit.swatches.map((s) => `<span class="og-sw" style="background:${s.c}">${esc(s.v)}</span>`).join('');
  const parts = [
    `<span class="og-kit-glow" style="${box(x - 90, top + 30, W + 180, H - 60)}"></span>`,
    `<span class="og-lid" style="${box(x - 9, top, W + 18, 30)}"></span>`,
    `<div class="og-case" style="left:${px(x)};top:${px(top + LID)};width:${px(W)}"><div class="og-face"><span class="og-ph">pH</span><div class="og-sws">${sws}</div></div></div>`,
  ];
  if (kit.ring) {
    const [a, b] = kit.ring;
    parts.push(`<span class="og-ring" style="${box(swLeft - 6, swTop + a * (SW + GAP) - 6, swW + 12, (b - a + 1) * SW + (b - a) * GAP + 12)}"></span>`);
  }
  const tagLeft = swLeft + swW + 76;
  for (const t of kit.tags) {
    const from = swLeft + swW + (Number.isInteger(t.at) ? 8 : 12);
    parts.push(`<span class="og-line" style="${box(from, rowMid(t.at) - 1, tagLeft - from, 2)}"></span>`);
    parts.push(`<span class="og-tag is-${t.tone}" style="left:${px(tagLeft)};top:${px(rowMid(t.at))}">${esc(t.label)}</span>`);
  }
  return parts.join('');
}

/** The /guides/pool-alkalinity hero chart, simplified: pH 7.0 to 8.2 over a week, the ideal 7.4 to 7.6 band and
 *  the steady line (alkalinity 100) with its green end ring. Illustration, like the page's. */
function phWeekSvg() {
  const X0 = 40, X1 = 386, YT = 14, YB = 128;
  const y = (p) => YB - ((p - 7.0) / 1.2) * (YB - YT);
  const x = (t) => X0 + (t / 6) * (X1 - X0);
  let d = '';
  for (let t = 0; t <= 6.0001; t += 0.1) d += (t ? ' L' : 'M') + x(t).toFixed(1) + ' ' + y(7.5 + 0.02 * Math.sin(t * 2.1) + 0.012 * Math.sin(t * 5.3)).toFixed(1);
  const grid = [7.0, 7.5, 8.0].map((p) => `<line x1="${X0}" x2="${X1}" y1="${y(p)}" y2="${y(p)}" stroke="rgba(14,19,34,.08)"/><text x="${X0 - 8}" y="${y(p) + 5}" text-anchor="end" font-size="14" font-weight="600" fill="#8a96aa">${p.toFixed(1)}</text>`).join('');
  const end = y(7.5 + 0.02 * Math.sin(12.6) + 0.012 * Math.sin(31.8));
  return `<svg viewBox="0 0 400 140">${grid}<rect x="${X0}" y="${y(7.6)}" width="${X1 - X0}" height="${y(7.4) - y(7.6)}" fill="rgba(16,185,129,.16)"/>`
    + `<text x="${X0 + 8}" y="${y(7.4) + 15}" font-size="11" font-weight="700" letter-spacing="1.6" fill="rgb(4,120,87)">IDEAL pH</text>`
    + `<path d="${d}" fill="none" stroke="#0e1322" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<circle cx="${X1}" cy="${end.toFixed(1)}" r="6" fill="#fff" stroke="#10b981" stroke-width="3.5"/></svg>`;
}

/** The /guides/how-to-shock-a-pool calculator, still, in a state ({ gallons, stab, product }): the same markup,
 *  stylesheet (landing/guides/ShockCalculator.css), numbers and icons (landing/guides/shockMath.js) as the page's
 *  component, without its script. */
export const SHOCK_CSS = readFileSync(join(ROOT, 'landing/guides/ShockCalculator.css'), 'utf8');
// The CPO guide's hero card (landing/guides/cpoPathCard.js), with its own stylesheet, as the page draws it.
export const CPO_CSS = readFileSync(join(ROOT, 'landing/guides/cpoPathCard.css'), 'utf8');
function calcHtml({ gallons, stab, product }) {
  const d = dose(gallons, stab, product);
  const [tag, tone] = stabTag(stab);
  const icon = (C) => renderToStaticMarkup(createElement(C, { size: 14, strokeWidth: 2, 'aria-hidden': 'true' }));
  const btn = (k, C) => `<button type="button" class="${k === product ? 'is-on' : ''}">${icon(C)}${esc(PRODUCTS[k].name)}</button>`;
  const range = (v, min, max) => `<input class="shk-range" type="range" min="${min}" max="${max}" value="${v}" style="--p:${((v - min) / (max - min)) * 100}%">`;
  return `<div class="shk"><div class="shk-top"><h2 class="shk-h">Pool shock calculator</h2><div class="shk-ans"><div class="shk-res"><div class="shk-txt">`
    + `<p class="shk-add">Add</p><p class="shk-amt">${esc(formatAmount(d.amount, product))}</p><p class="shk-line">${esc(PRODUCTS[product].line)}, to reach ${d.level} ppm</p></div>`
    + `<div class="shk-ico">${iconsHtml(d.amount, product, 'shkog')}</div></div></div></div>`
    + `<div class="shk-bot"><div class="shk-row"><label>Pool size</label><b>${gallons.toLocaleString('en-US')} gallons</b></div>${range(gallons, 5000, 40000)}`
    + `<div class="shk-row"><label>Stabilizer level</label><span class="shk-val"><i class="shk-tag is-${tone}">${esc(tag)}</i><b>${stab} ppm</b></span></div>${range(stab, 0, 100)}`
    + `<div class="shk-prod">${btn('liquid', Milk)}${btn('calhypo', ShoppingBag)}${btn('bleach', Milk)}</div></div></div>`;
}

/** One image's markup: the reference's .og block. */
export function imageHtml(img) {
  const cls = ['og', img.label ? 'is-text' : '', img.long ? 'is-long' : '', img.kit || img.big || img.pool || img.calc || img.cpo ? 'is-big' : '', img.pool ? 'is-pool' : '', img.pool === 'cloudy' ? 'is-cloudy' : '', img.pool === 'mustard' ? 'is-mustard' : '', img.calc ? 'is-calc' : '', img.cpo ? 'is-cpo' : '', img.light ? 'is-light' : '', img.output ? 'is-out' : '', img.level ? 'is-lvl' : '', img.pools ? 'is-pools' : '', img.myth ? 'is-myth' : '', img.widget ? 'is-wg' : '', img.lines ? 'is-lines' : ''].filter(Boolean).join(' ');
  const copy = `${img.label ? `<p class="og-label">${esc(img.label)}</p>` : ''}<p class="og-h">${esc(img.headline)}</p>${img.sub ? `<p class="og-s">${esc(img.sub)}</p>` : ''}`;
  // The light layout's card (img.sample: label, number, unit and rows), or the dark layouts' (img.card).
  // The salt guide's output card (img.output: { k, n, of: [line, line], on, key: [on, off], rows: [[tone, when, what]] }).
  const out = img.output;
  const outCard = out ? `<div class="og-card"><span class="og-ok">${esc(out.k)}</span><span class="og-ov"><b>${esc(out.n)}<small>%</small></b><span>${out.of.map(esc).join('<br>')}</span></span>`
    + `<span class="og-obar">${Array.from({ length: 10 }, (_, i) => `<i${i < out.on ? ' class="is-on"' : ''}></i>`).join('')}</span>`
    + `<span class="og-okey"><span><i class="is-on"></i>${esc(out.key[0])}</span><span><i></i>${esc(out.key[1])}</span></span>`
    + `<span class="og-orows">${out.rows.map(([t, w, a]) => `<span class="og-orow"><i${t === 'ok' ? ' class="is-ok"' : ''}></i><span>${esc(w)}</span><b>${esc(a)}</b></span>`).join('')}</span></div>` : '';
  // The chlorine level tool's answer card (img.level: { k, n, u, line, rows: [[stabilizer, level, on]] }).
  const lv = img.level;
  const lvCard = lv ? `<div class="og-card"><span class="og-ok">${esc(lv.k)}</span><span class="og-lvv"><b>${esc(lv.n)}</b><small>${esc(lv.u)}</small></span><span class="og-lvs">${esc(lv.line)}</span>`
    + `<span class="og-lvc">${lv.rows.map(([s, v, on]) => `<span class="og-lvr${on ? ' is-on' : ''}"><span>${esc(s)}</span><b>${esc(v)}</b></span>`).join('')}</span></div>` : '';
  // The free vs total chlorine guide's two-pool card (img.pools: { k, same: [before, chip, after], pools: [{ name, tone,
  // pill, freeShare, free, total }] }); the card's small lines are left out at this size.
  const pl = img.pools;
  const poolsCard = pl ? `<div class="og-card"><span class="og-pk">${esc(pl.k)}</span><span class="og-psame">${esc(pl.same[0])} <b>${esc(pl.same[1])}</b> ${esc(pl.same[2])}</span>`
    + pl.pools.map((p) => `<span class="og-fpool${p.tone === 'bad' ? ' is-bad' : ''}"><span class="og-ptop"><b>${esc(p.name)}</b><span class="og-ppill">${esc(p.pill)}</span></span>`
      + `<span class="og-pbar${p.freeShare < 100 ? ' is-split' : ''}"${p.freeShare < 100 ? ` style="grid-template-columns:${p.freeShare}fr ${100 - p.freeShare}fr"` : ''}><i></i>${p.freeShare < 100 ? '<i class="is-used"></i>' : ''}</span>`
      + `<span class="og-pread"><span><i></i>Free chlorine <b>${esc(p.free)}</b></span><span><i class="is-total"></i>Total chlorine <b>${esc(p.total)}</b></span></span></span>`).join('')
    + '</div>' : '';
  // The chlorine smell guide's myth-and-truth card (img.myth: { k, myth: [label, words], truth: [label, words] }); its
  // tags and footer are left out at this size.
  const my = img.myth;
  const mythCard = my ? `<div class="og-card"><span class="og-mk">${esc(my.k)}</span>`
    + `<span class="og-mbox"><span class="og-mlab"><i>×</i>${esc(my.myth[0])}</span><span class="og-mval">${esc(my.myth[1])}</span></span>`
    + `<span class="og-mbox is-truth"><span class="og-mlab"><i>✓</i>${esc(my.truth[0])}</span><span class="og-mval">${esc(my.truth[1])}</span></span></div>` : '';
  // The calculator widgets' card (img.widget: { title, tabs?, fields: [[label, value, unit]], result: { k, n, u, n2?, u2?, line?, rows? } }).
  const w = img.widget;
  const wgCard = w ? `<div class="og-card"><span class="og-wt">${esc(w.title)}</span>`
    + (w.tabs ? `<span class="og-wtabs">${w.tabs.map((x) => `<span>${esc(x)}</span>`).join('')}</span>` : '')
    + `<span class="og-wf${w.fields.length === 2 ? ' is-2' : ''}">${w.fields.map(([l, v, u]) => `<span><small>${esc(l)}</small><span>${esc(v)}<em>${esc(u)}</em></span></span>`).join('')}</span>`
    + `<span class="og-wr"><small>${esc(w.result.k)}</small><span class="og-wn"><b>${esc(w.result.n)}</b><i>${esc(w.result.u)}</i>${w.result.n2 ? `<b>${esc(w.result.n2)}</b><i>${esc(w.result.u2)}</i>` : ''}</span>`
    + (w.result.line ? `<span class="og-wl">${esc(w.result.line)}</span>` : '')
    + (w.result.rows ? w.result.rows.map(([l, v]) => `<span class="og-wrow"><span>${esc(l)}</span><b>${esc(v)}</b></span>`).join('') : '')
    + '</span></div>' : '';
  const card = wgCard || mythCard || poolsCard || outCard || lvCard || (img.sample ? `<div class="og-card"><span class="og-lk">${esc(img.sample.k)}</span><span class="og-lv"><b>${esc(img.sample.n)}</b><small>${esc(img.sample.u)}</small></span>${img.sample.rows.map(([l, v]) => `<span class="og-lr"><span>${esc(l)}</span><b>${esc(v)}</b></span>`).join('')}</div>`
    : img.card ? `<div class="og-card">${img.card.map(part).join('')}</div>` : '');
  const kit = img.kit ? kitHtml(img.kit) : img.pool ? `<span class="og-pool-glow"></span><div class="og-pool">${img.pool === 'cloudy' ? CLOUDY_POOL_SVG : img.pool === 'mustard' ? MUSTARD_SVG : greenPoolStill()}</div>` : img.calc ? `<div class="og-calc">${calcHtml(img.calc)}</div>` : img.cpo ? `<div class="og-cpo">${renderToStaticMarkup(createElement(CpoPathCard, { still: true }))}</div>` : '';
  const url = img.url ? `<p class="og-url">${esc(img.url)}</p>` : '';
  return `<div class="${cls}" data-file="${esc(img.file)}"><div class="og-logo">${img.light || img.widget ? LOGO_LIGHT : LOGO}</div><div class="og-copy">${copy}</div>${card}${kit}${url}</div>`;
}

const page = (body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${CSS}\n${SHOCK_CSS}\n${CPO_CSS}</style></head><body>${body}</body></html>`;

// Run in the page: every font loaded, and nothing outside its box. Returns the problems found.
const CHECK = `(async () => {
  await Promise.all([...document.fonts].map((f) => f.load()));
  await document.fonts.ready;
  const problems = [...document.fonts].filter((f) => f.status !== 'loaded').map((f) => 'font ' + f.weight + ' did not load');
  const og = document.querySelector('.og');
  const inside = (r, b, pad = 0.5) => r.left >= b.left - pad && r.top >= b.top - pad && r.right <= b.right + pad && r.bottom <= b.bottom + pad;
  const name = (el) => el.className ? el.tagName.toLowerCase() + '.' + String(el.className).split(' ').join('.') : el.tagName.toLowerCase();
  const contentBox = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    return { left: r.left + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.paddingRight), top: r.top + parseFloat(s.paddingTop), bottom: r.bottom - parseFloat(s.paddingBottom) }; };
  const image = og.getBoundingClientRect();
  const card = og.querySelector('.og-card'); const copy = og.querySelector('.og-copy'); const logo = og.querySelector('.og-logo');
  // Every line of text, as drawn.
  const walker = document.createTreeWalker(og, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    if (!n.textContent.trim()) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const host = n.parentElement;
    for (const r of range.getClientRects()) {
      const text = JSON.stringify(n.textContent.trim().slice(0, 40));
      if (!inside(r, image)) problems.push(text + ' runs outside the image');
      if (card && card.contains(host) && !inside(r, contentBox(card))) problems.push(text + ' runs outside the card');
      if (copy.contains(host) && !inside(r, copy.getBoundingClientRect())) problems.push(text + ' runs outside the headline column');
      if (copy.contains(host) && r.top < logo.getBoundingClientRect().bottom) problems.push(text + ' runs into the logo');
    }
  }
  // Boxes whose content is wider than they are (cut off, or spilling past their edge), or, where the box
  // hides what overflows it, taller. (A tight line-height lets letters reach past their line's box, so
  // height is only checked where that would cut them off; the text check above covers the image's edge.)
  for (const el of og.querySelectorAll('*')) {
    if (el.closest('svg')) continue;
    const s = getComputedStyle(el);
    if (s.display === 'inline') continue;
    if (el.scrollWidth > el.clientWidth + 1 || (s.overflow !== 'visible' && el.scrollHeight > el.clientHeight + 1)) problems.push(name(el) + ' overflows (' + el.scrollWidth + '×' + el.scrollHeight + ' in ' + el.clientWidth + '×' + el.clientHeight + ')');
  }
  if (card) {
    const c = card.getBoundingClientRect();
    if (!inside(c, image)) problems.push('the card runs outside the image');
    if (copy.getBoundingClientRect().right > c.left) problems.push('the headline column runs under the card');
    for (const el of card.querySelectorAll('*')) if (!el.closest('svg') && !inside(el.getBoundingClientRect(), contentBox(card))) problems.push(name(el) + ' runs outside the card');
  }
  return problems;
})()`;

function findChrome() {
  return [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser']
    .find((p) => p && existsSync(p));
}
const freePort = () => new Promise((r) => { const s = createServer().listen(0, () => { const { port } = s.address(); s.close(() => r(port)); }); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Headless Chrome with a tiny DevTools client: { send(method, params), close() }. */
export async function openChrome() {
  const chromePath = findChrome();
  if (!chromePath) throw new Error('share-images: Chrome not found – set CHROME_PATH');
  const port = await freePort();
  const profile = mkdtempSync(join(tmpdir(), 'share-images-'));
  const proc = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run',
    '--force-color-profile=srgb', '--allow-file-access-from-files', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
  const close = () => { try { proc.kill(); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} };
  let target;
  for (let i = 0; i < 75 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch {}
    if (!target) await sleep(200);
  }
  if (!target) { close(); throw new Error('share-images: Chrome did not start'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map(); const loads = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const { r, j } = pending.get(m.id); pending.delete(m.id); m.error ? j(new Error(m.error.message)) : r(m.result); }
    if (m.method === 'Page.loadEventFired') loads.splice(0).forEach((r) => r());
  };
  const send = (method, params = {}) => new Promise((r, j) => { const n = ++id; pending.set(n, { r, j }); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
  return {
    send,
    async load(url) { const loaded = new Promise((r) => loads.push(r)); await send('Page.navigate', { url }); await loaded; },
    async evaluate(expression) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (exceptionDetails) throw new Error(`share-images: ${exceptionDetails.exception?.description || exceptionDetails.text}`);
      return result.value;
    },
    async png(clip = { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 }) {
      return Buffer.from((await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true })).data, 'base64');
    },
    close() { try { ws.close(); } catch {} close(); },
  };
}

async function main() {
  const keys = process.argv.slice(2);
  const unknown = keys.filter((k) => !SHARE_IMAGES[k]);
  if (unknown.length) throw new Error(`share-images: no entry ${unknown.join(', ')} in shareImages.js`);
  const dir = mkdtempSync(join(tmpdir(), 'share-images-pages-'));
  const chrome = await openChrome();
  const failed = [];
  try {
    for (const key of keys.length ? keys : Object.keys(SHARE_IMAGES)) {
      const img = SHARE_IMAGES[key];
      const file = join(dir, `${img.file}.html`);
      writeFileSync(file, page(imageHtml(img)));
      await chrome.load(pathToFileURL(file).href);
      const problems = await chrome.evaluate(CHECK);
      if (problems.length) { failed.push(`${key} (${img.file}.png):\n    ${[...new Set(problems)].join('\n    ')}`); continue; }
      writeFileSync(join(OUT, `${img.file}.png`), await chrome.png());
      console.log(`drew public/og/${img.file}.png`);
    }
  } finally {
    chrome.close();
    rmSync(dir, { recursive: true, force: true });
  }
  if (failed.length) {
    console.log(`\nNot drawn, text would be clipped or a font is missing:\n  ${failed.join('\n  ')}`);
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
