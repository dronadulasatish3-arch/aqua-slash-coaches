import { Meeting } from '../types';
import { formatTime, getCoachById } from './format';
import { formatWhatsAppDisplay, normalizeWhatsAppNumber } from './share';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildMarkdownExport(meeting: Meeting): string {
  const lines: string[] = [];
  lines.push(`# ${meeting.title}`);
  lines.push(`**Date:** ${meeting.dateLabel} · ${meeting.scheduledTime}`);
  if (meeting.deck) {
    lines.push(`**Founder:** ${meeting.deck.founder}`);
    lines.push(`**Tagline:** *${meeting.deck.tagline}*`);
  }
  lines.push('');
  lines.push('## Quick Summary');
  lines.push(meeting.hostSummary);
  lines.push('');

  if (meeting.deck) {
    meeting.deck.sections.forEach((s) => {
      lines.push(`## ${s.number}. ${s.title} (${formatTime(s.startSec)})`);
      s.paragraphs?.forEach((p) => lines.push(p));
      if (s.tagline) lines.push(`\n> **${s.tagline}**`);
      s.bullets?.forEach((b) => lines.push(`- ${b}`));
      if (s.number === 3) {
        meeting.deck!.businessQuestions.forEach((q) => {
          lines.push(`\n### ${q.number}. ${q.question}`);
          q.bullets?.forEach((b) => lines.push(`- ${b}`));
          q.milestones?.forEach((m) => {
            lines.push(`**${m.period}:**`);
            m.metrics.forEach((mt) => lines.push(`- ${mt.label}: **${mt.value}**`));
          });
        });
      }
      if (s.number === 4) {
        meeting.deck!.problems.forEach((p) => {
          lines.push(`\n### Problem ${p.number}: ${p.title}`);
          lines.push(`> ${p.quote}`);
        });
      }
      if (s.number === 5) {
        meeting.deck!.coachQuestions.forEach((q) => {
          lines.push(`\n**${q.title}:** ${q.prompt}`);
        });
      }
      lines.push('');
    });
  }

  if (meeting.decisions.length > 0) {
    lines.push('## Key Decisions');
    meeting.decisions.forEach((d) => {
      lines.push(`- **[${formatTime(d.timeSec)}] ${d.title}** — ${d.context}`);
    });
    lines.push('');
  }

  if (meeting.actions.length > 0) {
    lines.push('## Action Items');
    meeting.actions.forEach((a) => {
      const assignee = getCoachById(meeting.coaches, a.assigneeId)?.name || 'Unassigned';
      lines.push(`- [${a.done ? 'x' : ' '}] ${a.title} (${assignee} · Due: ${a.dueDate})`);
    });
    lines.push('');
  }

  return lines.join('\n');
}

export function buildStandaloneHtmlExport(meeting: Meeting): string {
  const deck = meeting.deck;
  if (!deck) {
    const items = meeting.moments
      .map(
        (m) =>
          `<div class="item"><span class="ts">${formatTime(m.timeSec)}</span><div><strong>${esc(
            m.title
          )}</strong><p>${esc(m.summary)}</p></div></div>`
      )
      .join('');
    return `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${esc(
      meeting.title
    )}</title><style>body{font-family:system-ui,sans-serif;background:#f3f7fb;color:#0b1f3a;margin:0;padding:24px}.card{max-width:720px;margin:0 auto;background:#fff;border-radius:16px;padding:24px;border:1px solid #d8e4ef}.item{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid #eef3f8}.ts{font-family:monospace;color:#0369a1;background:#eaf2f9;padding:2px 8px;border-radius:6px;height:fit-content}</style></head><body><div class="card"><h1>${esc(
      meeting.title
    )}</h1><p>${esc(meeting.hostSummary)}</p>${items}</div></body></html>`;
  }

  const safeJson = JSON.stringify(deck).replace(/</g, '\\u003c');
  const safeTitle = JSON.stringify(meeting.title).replace(/</g, '\\u003c');
  const waNum = normalizeWhatsAppNumber(meeting.founderWhatsApp);
  const waDisplay = formatWhatsAppDisplay(meeting.founderWhatsApp);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(meeting.title)} — Step-by-Step Catch-Up</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;background:#F3F7FB;color:#0B1F3A;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.55}
  .wrap{max-width:780px;margin:0 auto;padding:18px 14px 48px}
  .hero{background:linear-gradient(135deg,#09203A 0%,#0369A1 60%,#06B6D4 100%);color:#fff;padding:22px 20px;border-radius:18px;margin-bottom:14px}
  .hero small{opacity:.85;font-weight:600;display:block;font-size:12px}
  .hero h1{margin:4px 0;font-size:22px}
  .hero .tag{display:inline-block;margin-top:8px;background:rgba(255,255,255,.16);padding:5px 11px;border-radius:999px;font-weight:700;font-size:12.5px}
  .prog{background:#fff;border:1px solid #D8E4EF;border-radius:14px;padding:12px 14px;margin-bottom:14px}
  .prog-top{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;margin-bottom:8px;gap:8px;flex-wrap:wrap}
  .track{height:7px;background:#E5EFF7;border-radius:999px;overflow:hidden}
  .fill{height:100%;background:linear-gradient(90deg,#0284C7,#06B6D4);transition:width .25s ease}
  .stage{background:#fff;border:1px solid #D8E4EF;border-radius:18px;padding:22px 20px;box-shadow:0 8px 24px rgba(11,31,58,.06);min-height:300px}
  .eyebrow{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#0284C7;margin-bottom:4px}
  .eyebrow.warn{color:#B45309}
  .eyebrow.ok{color:#059669}
  h2{margin:0 0 8px;font-size:22px}
  .lead{color:#425A73;font-size:14.5px;margin:0 0 14px}
  blockquote{margin:12px 0;padding:16px 18px;background:#F4FAFF;border-left:4px solid #0284C7;border-radius:0 12px 12px 0}
  blockquote p{margin:0 0 10px}
  blockquote footer{font-weight:700;color:#0369A1;font-size:13px}
  .tagline-box{margin-top:14px;padding:14px 16px;background:linear-gradient(135deg,#ECFEFF,#E0F2FE);border:1px solid #A5F3FC;border-radius:12px;font-weight:800;font-size:17px}
  .q-pills{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
  .q-pill{border:1px solid #CBDCEB;background:#F7FAFD;color:#334E68;border-radius:999px;padding:5px 11px;font-weight:700;font-size:12px;cursor:pointer}
  .q-pill.active{background:#0284C7;border-color:#0284C7;color:#fff}
  .q-box{background:#F7FBFF;border:1px solid #D5E6F5;border-radius:14px;padding:16px}
  .q-box h3{margin:2px 0 10px;font-size:17px}
  ul,ol{margin:6px 0;padding-left:20px}
  li{margin:6px 0}
  .targets{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:8px}
  .tcard{border-radius:12px;padding:14px;border:1.5px solid #0284C7;background:#fff}
  .tcard.dark{background:#0B1F3A;color:#fff;border-color:#0B1F3A}
  .tcard .tp{font-size:11px;font-weight:800;text-transform:uppercase;color:#0369A1;margin-bottom:8px}
  .tcard.dark .tp{color:#7DD3FC}
  .mgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
  .m{background:#F1F7FD;padding:8px 10px;border-radius:8px}
  .tcard.dark .m{background:rgba(255,255,255,.1)}
  .m strong{display:block;font-size:18px}
  .m small{font-size:11px;opacity:.8}
  .prob{background:#FFFBEB;border:1.5px solid #FCD34D;border-radius:12px;padding:15px;margin-bottom:12px}
  .prob h3{margin:4px 0 6px;color:#451A03;font-size:16px}
  .prob p{margin:0;color:#78350F;font-size:14px}
  .idea{display:flex;gap:10px;align-items:center;background:#F0F9FF;border:1px solid #BAE6FD;padding:11px 13px;border-radius:11px;margin-bottom:8px;font-weight:600;font-size:14px}
  .num{width:24px;height:24px;border-radius:50%;background:#0284C7;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;flex-shrink:0}
  .field{display:block;margin-bottom:12px}
  .field label{display:block;font-size:13px;font-weight:700;margin-bottom:5px}
  .field input,.field textarea{width:100%;border:1px solid #C2D5E6;border-radius:9px;padding:10px 12px;font:inherit;font-size:14px}
  .choice{border:1.5px solid #D8E4EF;border-radius:12px;padding:12px 14px;margin-bottom:8px;cursor:pointer;background:#F7FAFD}
  .choice.sel{border-color:#059669;background:#ECFDF5}
  .choice strong{display:block}
  .nav{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:20px;padding-top:16px;border-top:1px solid #E5EFF7;flex-wrap:wrap}
  .btn{border:1px solid transparent;border-radius:10px;padding:10px 16px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px}
  .btn.primary{background:#0284C7;color:#fff}
  .btn.sec{background:#fff;border-color:#C2D5E6;color:#0B1F3A}
  .btn.wa{background:#16A34A;color:#fff}
  .btn:disabled{opacity:.45;cursor:not-allowed}
  .receipt{background:#ECFDF5;border:1.5px solid #6EE7B7;border-radius:12px;padding:14px;margin-top:12px}
  .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  @media(max-width:520px){.nav .btn{flex:1}.mgrid{grid-template-columns:1fr 1fr}}
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <small>Founder: ${esc(deck.founder)} · Step-by-Step Coaches Catch-Up</small>
    <h1>${esc(meeting.title)}</h1>
    <span class="tag">${esc(deck.tagline)}</span>
  </div>
  <div class="prog">
    <div class="prog-top"><span id="stepLabel">Step 1 of 8</span><span id="pctLabel">7%</span></div>
    <div class="track"><div class="fill" id="bar" style="width:7%"></div></div>
  </div>
  <div class="stage" id="stage"></div>
</div>
<script>
const DECK = ${safeJson};
const TITLE = ${safeTitle};
const WA_NUM = ${JSON.stringify(waNum)};
const WA_DISPLAY = ${JSON.stringify(waDisplay)};
let step = 1, qIdx = 0;
const state = { name:'', phone:'', area:'', q1:'', q2:'', risk:'yes', avail:'' };
function e(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function micro(){
  if(step===1) return 1;
  if(step===2) return 2;
  if(step===3) return 3+qIdx;
  if(step===4) return 10;
  if(step===5) return 11;
  if(step===6) return 12;
  if(step===7) return 13;
  return 14;
}
function riskLabel(r){
  if(r==='yes') return "YES — Ready to take the risk & join Aqua Slash";
  if(r==='maybe') return "Open to discuss further";
  return "Need 1-on-1 call details first";
}
function replyText(){
  return [
    "🌊 *Aqua Slash — Coach Catch-Up Reply*",
    "Meeting: " + TITLE,
    "Coach: " + (state.name || "Swimming Coach") + (state.area ? " ("+state.area+")" : ""),
    state.phone ? "Contact: " + state.phone : "",
    state.avail ? "Availability: " + state.avail : "",
    "",
    "*Question 1:* " + (state.q1 || "(Not answered)"),
    "",
    "*Question 2:* " + (state.q2 || "(Not answered)"),
    "",
    "*Startup Risk Commitment:* " + riskLabel(state.risk)
  ].filter(Boolean).join("\\n");
}
function render(){
  const pct = Math.round((micro()/14)*100);
  document.getElementById('bar').style.width = pct + '%';
  document.getElementById('pctLabel').textContent = pct + '%';
  document.getElementById('stepLabel').textContent = step===3 ? 'Step 3 of 8 · Question '+(qIdx+1)+' of 7' : 'Step '+step+' of 8';
  const el = document.getElementById('stage');
  let html = '';
  if(step===1){
    html = '<span class="eyebrow">Step 1 · Welcome</span><h2>1. Founder Introduction</h2><blockquote>'+
      DECK.sections[0].paragraphs.map(p=>'<p>'+e(p)+'</p>').join('')+
      '<footer>— '+e(DECK.founder)+', Founder of '+e(DECK.brand)+'</footer></blockquote>';
  } else if(step===2){
    html = '<span class="eyebrow">Step 2 · Who We Are</span><h2>2. Introduction to Aqua Slash</h2>'+
      DECK.sections[1].paragraphs.map(p=>'<p class="lead">'+e(p)+'</p>').join('')+
      '<div class="tagline-box">'+e(DECK.tagline)+'</div>';
  } else if(step===3){
    const q = DECK.businessQuestions[qIdx];
    const pills = DECK.businessQuestions.map((x,i)=>'<button class="q-pill '+(i===qIdx?'active':'')+'" onclick="qIdx='+i+';render()">Q'+x.number+'</button>').join('');
    let body = '';
    if(q.milestones){
      body = '<div class="targets">'+q.milestones.map(m=>'<div class="tcard '+(m.highlight?'':'dark')+'"><div class="tp">'+e(m.period)+'</div><div class="mgrid">'+
        m.metrics.map(mt=>'<div class="m"><strong>'+e(mt.value)+'</strong><small>'+e(mt.label)+'</small></div>').join('')+'</div></div>').join('')+'</div>';
    } else {
      body = '<ul>'+q.bullets.map(b=>'<li>'+e(b)+'</li>').join('')+'</ul>';
    }
    html = '<span class="eyebrow">Step 3 · 7 Business Questions</span><h2>Our Seven Business Questions</h2><div class="q-pills">'+pills+'</div><div class="q-box"><small>Question '+q.number+' of 7</small><h3>'+e(q.question)+'</h3>'+body+'</div>';
  } else if(step===4){
    html = '<span class="eyebrow warn">Step 4 · Challenges</span><h2>The Two Problems We Are Facing</h2>'+
      DECK.problems.map(p=>'<div class="prob"><strong>Problem '+p.number+'</strong><h3>'+e(p.title)+'</h3><p>&ldquo;'+e(p.quote)+'&rdquo;</p></div>').join('');
  } else if(step===5){
    html = '<span class="eyebrow">Step 5 · Your Turn First</span><h2>What Would You Do in Our Situation?</h2><p class="lead">Share your answers before seeing what Aqua Slash came up with.</p>'+
      '<div class="field"><label>Your Name</label><input id="fName" value="'+e(state.name)+'" placeholder="e.g., Coach Kiran"/></div>'+
      '<div class="field"><label>Phone / WhatsApp (Optional)</label><input id="fPhone" value="'+e(state.phone)+'" placeholder="For 1-on-1 follow-up"/></div>'+
      '<div class="field"><label>Question 1: '+e(DECK.coachQuestions[0].prompt)+'</label><textarea id="fQ1" rows="3">'+e(state.q1)+'</textarea></div>'+
      '<div class="field"><label>Question 2: '+e(DECK.coachQuestions[1].prompt)+'</label><textarea id="fQ2" rows="3">'+e(state.q2)+'</textarea></div>';
  } else if(step===6){
    const mine = (state.q1.trim() || state.q2.trim())
      ? '<div class="receipt" style="margin-top:12px"><strong>Your Suggestions (Saved from Step 5):</strong>'+
        (state.q1.trim() ? '<p style="margin:6px 0 0;font-size:13.5px"><b>Q1:</b> '+e(state.q1)+'</p>' : '')+
        (state.q2.trim() ? '<p style="margin:4px 0 0;font-size:13.5px"><b>Q2:</b> '+e(state.q2)+'</p>' : '')+
        '</div>'
      : '';
    html = '<span class="eyebrow">Step 6 · Our Initial Ideas</span><h2>What We Have Come Up With</h2><p class="lead">Our initial thoughts are:</p>'+
      DECK.initialIdeas.map((x,i)=>'<div class="idea"><span class="num">'+(i+1)+'</span><span>'+e(x)+'</span></div>').join('')+
      '<p class="lead" style="margin-top:10px">These are our initial ideas. We want to hear your suggestions before finalizing the system.</p>'+mine;
  } else if(step===7){
    html = '<span class="eyebrow ok">Step 7 · Final Question</span><h2>Are You Ready to Take the Risk for a Startup?</h2>'+
      '<p class="lead">Are you ready to work with a startup, take calculated risks, accept professional responsibilities and grow together?</p>'+
      '<div class="choice '+(state.risk==='yes'?'sel':'')+'" onclick="state.risk=\\'yes\\';render()"><strong>YES — Ready to take the risk &amp; build together</strong></div>'+
      '<div class="choice '+(state.risk==='maybe'?'sel':'')+'" onclick="state.risk=\\'maybe\\';render()"><strong>Open to discuss further</strong></div>'+
      '<div class="choice '+(state.risk==='discuss'?'sel':'')+'" onclick="state.risk=\\'discuss\\';render()"><strong>Need a 1-on-1 call first</strong></div>'+
      '<div class="field" style="margin-top:12px"><label>Your Name</label><input id="fName2" value="'+e(state.name)+'" placeholder="e.g., Coach Kiran"/></div>'+
      '<div class="field"><label>Preferred Area &amp; Availability (Optional)</label><input id="fArea" value="'+e(state.area)+'" placeholder="Area / best time for call"/></div>';
  } else {
    const rt = replyText();
    html = '<span class="eyebrow ok">Step 8 · Closing</span><h2>Closing &amp; Send Reply</h2><blockquote>'+
      DECK.sections[7].paragraphs.map(p=>'<p>'+e(p)+'</p>').join('')+
      '<footer>— '+e(DECK.founder)+', '+e(DECK.brand)+'</footer></blockquote>'+
      '<div class="receipt"><strong>Your Reply Ready for Satish:</strong><pre style="white-space:pre-wrap;font-family:inherit;font-size:13px;margin:8px 0">'+e(rt)+'</pre>'+
      '<div class="actions"><a class="btn wa" href="https://wa.me/'+WA_NUM+'?text='+encodeURIComponent(rt)+'" target="_blank" rel="noreferrer">Send to Satish on WhatsApp ('+e(WA_DISPLAY)+')</a>'+
      '<button id="copyBtn" class="btn primary" onclick="copyReply()">Copy Reply</button></div>'+
      '<p style="font-size:12px;color:#065F46;margin:10px 0 0">Tapping <b>Send to Satish on WhatsApp</b> opens chat with <b>'+e(WA_DISPLAY)+'</b> directly, with your answers already typed — just tap Send.</p></div>';
  }
  const nextLbl = step===1 ? 'Next: About Aqua Slash →' : step===2 ? 'Next: 7 Questions →' : step===3 && qIdx<6 ? 'Next: Q'+(qIdx+2)+' →' : step===3 ? 'Next: Problems →' : step===4 ? 'Next: Your Answers →' : step===5 ? 'Save & See Our Ideas →' : step===6 ? 'Next: Startup Risk →' : step===7 ? 'Finish & Closing →' : 'Read Again';
  el.innerHTML = html + '<div class="nav"><button class="btn sec" '+(step===1?'disabled':'')+' onclick="goBack()">← Back</button><button class="btn primary" onclick="goNext()">'+nextLbl+'</button></div>';
}
function saveInputs(){
  const n=document.getElementById('fName'); if(n) state.name=n.value;
  const p=document.getElementById('fPhone'); if(p) state.phone=p.value;
  const q1=document.getElementById('fQ1'); if(q1) state.q1=q1.value;
  const q2=document.getElementById('fQ2'); if(q2) state.q2=q2.value;
  const n2=document.getElementById('fName2'); if(n2) state.name=n2.value;
  const ar=document.getElementById('fArea'); if(ar) state.area=ar.value;
}
function goNext(){
  saveInputs();
  if(step===3 && qIdx<6){ qIdx++; render(); return; }
  if(step===8){ step=1; qIdx=0; render(); return; }
  step++; if(step===3) qIdx=0; render();
  window.scrollTo({top:0,behavior:'smooth'});
}
function goBack(){
  saveInputs();
  if(step===3 && qIdx>0){ qIdx--; render(); return; }
  if(step===4){ step=3; qIdx=6; render(); return; }
  step=Math.max(1,step-1); render();
  window.scrollTo({top:0,behavior:'smooth'});
}
function copyReply(){
  const t = replyText();
  const btn = document.getElementById('copyBtn');
  function done(){
    if(btn){ btn.textContent = '✓ Copied! Paste in Satish WhatsApp'; setTimeout(()=>{ btn.textContent = 'Copy Reply'; }, 2400); }
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(done).catch(()=>{ prompt('Copy your reply:', t); });
  } else {
    const ta = document.createElement('textarea');
    ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch(err){ prompt('Copy your reply:', t); }
    document.body.removeChild(ta);
  }
}
render();
</script>
</body>
</html>`;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
