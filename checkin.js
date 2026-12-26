// ---------- Free Mind & Mood check-in (self-contained: nothing here touches the rest of the page) ----------
(function(){
/* ============================================================
   SETTINGS: edit this block before launch.
   ============================================================ */
const CONFIG = {
  // Version A = anxiety + self-esteem only. Version B adds depression.
  // Set to true ONLY after the safety checklist (Part 4) is fully ticked.
  depressionEnabled: false,

  // Safety message details. Replace each with a number you have verified by calling.
  // Leave a line empty ("") and it is simply not shown to users. Never leave [Insert ...] text here.
  emergencyNumber: "",
  crisisLine:      "",
  hospitalDetails: "",
  contactDetails:  "brainfirstnigeria@gmail.com",

  // The one link shown at the end of the results: the "Book a call" button.
  bookCallUrl: "https://calendly.com/filanioluwaseun45"
};

/* Result bands. Keep easy to edit. */
const BANDS = {
  gad:[
    {max:4,  label:"Minimal",  text:"Your answers suggest little anxiety over the last 2 weeks. If something still feels off, trust that and talk to someone."},
    {max:9,  label:"Mild",     text:"You reported some anxiety. This is common, and small daily habits can help: regular sleep, movement, and writing down what is worrying you. If it grows or starts affecting your day, reach out for support."},
    {max:14, label:"Moderate", text:"Your answers suggest anxiety that is likely affecting your life. This is a good point to speak with a counsellor or doctor. You do not have to wait until it gets worse."},
    {max:21, label:"Severe",   text:"Your answers suggest a high level of anxiety. Please speak with a qualified professional soon. If you feel unsafe or overwhelmed right now, contact a trusted person or your nearest hospital."}
  ],
  phq:[
    {max:4,  label:"Minimal",           text:"Your answers suggest few symptoms of low mood over the last 2 weeks. If something still feels heavy, it is worth talking to someone anyway."},
    {max:9,  label:"Mild",              text:"You reported some low-mood symptoms. Many people do at times. Regular sleep, movement, daylight, and talking to someone you trust can help. If this lasts or gets worse, please reach out for support."},
    {max:14, label:"Moderate",          text:"Your answers suggest symptoms that are likely affecting your life. This is a good time to speak with a counsellor or doctor. You do not have to carry this alone."},
    {max:19, label:"Moderately severe", text:"Your answers suggest a high level of low-mood symptoms. Please speak with a qualified professional soon. If it feels like too much, tell someone you trust today."},
    {max:27, label:"Severe",            text:"Your answers suggest a high level of low-mood symptoms. Please speak with a qualified professional soon. If it feels like too much, tell someone you trust today."}
  ],
  rse:[
    {max:14, label:"Lower than typical", text:"Your answers suggest that you are being hard on yourself right now. Feelings about ourselves can change, and they are shaped by experiences, not by who you are. Talking to a counsellor can help. Small steps like noticing what you did well each day can start to shift things."},
    {max:25, label:"Typical range",      text:"Your answers sit in a typical range. Most people have days when they feel more or less sure of themselves. Look at which statements were hardest for you. That is the place to work on first."},
    {max:30, label:"Higher than typical",text:"Your answers suggest that you hold a mostly positive view of yourself. Keep protecting that, especially on difficult days."}
  ]
};

/* ============================================================
   QUESTION CONTENT. Wording and scoring as published. Do not reword.
   ============================================================ */
const FREQ = ["Not at all","Several days","More than half the days","Nearly every day"];
const AGREE = ["Strongly agree","Agree","Disagree","Strongly disagree"];
const PFREQ = ["Never","Sometimes","Often","Very often"];
const DIFFICULTY = ["Not difficult at all","Somewhat difficult","Very difficult","Extremely difficult"];
const FOLLOWUP = "If you checked any problems, how difficult have these made it for you to do your work, take care of things at home, or get along with other people?";

const SCREENERS = {
  gad:{
    key:"gad", name:"Anxiety", max:21, followup:true, group:"mind", pickTitle:"Anxiety", pickSub:"7 questions, about 2 minutes",
    introTitle:"Anxiety check",
    intro:"This short check looks at how anxiety has shown up for you over the last 2 weeks. It takes about 2 minutes. It is not a diagnosis. It helps you see whether what you feel is worth talking about with a professional.",
    stem:"Over the last 2 weeks, how often have you been bothered by the following problem?",
    items:[
      "Feeling nervous, anxious, or on edge",
      "Not being able to stop or control worrying",
      "Worrying too much about different things",
      "Trouble relaxing",
      "Being so restless that it is hard to sit still",
      "Becoming easily annoyed or irritable",
      "Feeling afraid, as if something awful might happen"
    ],
    flagAt:10,
    disclaimer:"This screener does not diagnose anxiety or any other condition. Only a qualified professional can do that."
  },
  rse:{
    key:"rse", name:"Self-esteem", max:30, followup:false, group:"mind", pickTitle:"Self-esteem", pickSub:"10 statements, about 2 minutes",
    introTitle:"Self-esteem check",
    intro:"This short check looks at how you feel about yourself in general. It takes about 2 minutes. It is not a diagnosis. There are no right or wrong answers, so answer the way you honestly feel.",
    stem:"",
    items:[
      {t:"On the whole, I am satisfied with myself.", rev:false},
      {t:"At times, I think I am no good at all.", rev:true},
      {t:"I feel that I have a number of good qualities.", rev:false},
      {t:"I am able to do things as well as most other people.", rev:false},
      {t:"I feel I do not have much to be proud of.", rev:true},
      {t:"I certainly feel useless at times.", rev:true},
      {t:"I feel that I am a person of worth, at least on an equal plane with others.", rev:false},
      {t:"I wish I could have more respect for myself.", rev:true},
      {t:"All in all, I am inclined to feel that I am a failure.", rev:true},
      {t:"I take a positive attitude toward myself.", rev:false}
    ],
    flagBelow:14,
    disclaimer:"This screener does not diagnose any condition. It reflects how you felt as you answered."
  },
  phq:{
    key:"phq", name:"Low mood", max:27, followup:true, group:"mind", pickTitle:"Low mood", pickSub:"9 questions, about 3 minutes. Some are personal.",
    introTitle:"Low mood check",
    intro:"This short check looks at how low mood has affected you over the last 2 weeks. It takes about 3 minutes. It is not a diagnosis. Some questions are personal, and you can stop at any time. If you are struggling right now, support is listed on the results page.",
    stem:"Over the last 2 weeks, how often have you been bothered by the following problem?",
    items:[
      "Little interest or pleasure in doing things",
      "Feeling down, depressed, or hopeless",
      "Trouble falling or staying asleep, or sleeping too much",
      "Feeling tired or having little energy",
      "Poor appetite or overeating",
      "Feeling bad about yourself, or that you are a failure or have let yourself or your family down",
      "Trouble concentrating on things, such as reading the newspaper or watching television",
      "Moving or speaking so slowly that other people could have noticed. Or the opposite: being so fidgety or restless that you have been moving around a lot more than usual",
      "Thoughts that you would be better off dead, or of hurting yourself in some way"
    ],
    flagAt:10,
    disclaimer:"This screener does not diagnose depression or any other condition. Only a qualified professional can do that."
  },

  /* ---- Focus fragmentation group: BrainFirst's own self-reflection profiles (not validated clinical tests) ---- */
  att:{
    key:"att", name:"Attention and Executive Function", max:84, followup:false, group:"focus",
    pickTitle:"Attention and Executive Function",
    pickSub:"28 statements and 6 short questions, about 8 minutes",
    introTitle:"Attention and Executive Function Profile",
    intro:"This profile maps how attention and executive skills show up in your daily life: focus, starting tasks, planning, time, memory, and follow-through. It has 28 statements and 6 short questions, and takes about 8 minutes. It is a self-reflection tool. It is not a diagnosis and not a validated clinical test, and it does not replace an assessment by a qualified clinician.",
    stem:"Over the last 6 months, how often has this been true for you?",
    scale:PFREQ,
    tieOrder:[1,2,3,0,4,5,6],
    areas:[
      {name:"Focus and staying on track",
       items:[
        "My mind wanders in meetings, lectures, or services, even when the topic matters to me.",
        "I start reading or watching something and realise I took in very little.",
        "My phone, WhatsApp, or social media pulls me away from what I am doing before I notice.",
        "I can focus for hours on something that excites me, but struggle badly with tasks that do not."],
       meaning:"Your attention drifts, or gets pulled away by phones and distractions, and it is hard to hold on to tasks that do not excite you.",
       exp:["Put your phone in another room for one 25-minute work block a day.","Keep a \"parking lot\" note: write stray thoughts there and return to the task."]},
      {name:"Starting tasks",
       items:[
        "I put off important tasks until the last minute.",
        "I know exactly what I need to do, but I cannot make myself begin.",
        "I feel stuck at the start of big tasks, unsure where to begin.",
        "I only really get going when a deadline is very close or panic sets in."],
       meaning:"You know what to do but cannot begin, so important things wait until the last minute.",
       exp:["Use the 5-minute start rule: promise yourself only five minutes, then decide whether to stop.","Write down the very first physical action, such as \"open the file\" or \"write the first line.\""]},
      {name:"Planning and organising",
       items:[
        "My plans fall apart because I have not thought through the steps.",
        "My desk, room, bag, or phone is disorganised in ways that slow me down.",
        "I find it hard to break a big goal into smaller steps.",
        "I lose track of papers, receipts, files, or messages I need."],
       meaning:"Goals stay big and unclear, and papers, files, and spaces are hard to keep in order.",
       exp:["Before any task, write three steps on paper.","Choose one home for important papers and files, and put them there at once."]},
      {name:"Time awareness",
       items:[
        "I underestimate how long things will take.",
        "I arrive late or rush at the last minute, even when I meant to be early.",
        "I lose track of time on one task and miss other things I had to do.",
        "I find it hard to tell how much of my day or week is left."],
       meaning:"Tasks take longer than you expect, and time slips by without you noticing.",
       exp:["For five tasks, write your guess, time the real task, and compare. Then add half again to your next guess.","Set an alarm to leave 15 minutes earlier than you think you need to."]},
      {name:"Remembering",
       items:[
        "I forget what I was about to do, or why I walked into a room.",
        "I forget instructions soon after hearing them.",
        "I forget to pay bills, renew data, or reply to messages unless I set reminders.",
        "After an interruption, I lose my place in a task and struggle to get back to it."],
       meaning:"Instructions, plans, and small duties slip away, and interruptions break your thread.",
       exp:["Put every task and promise in one place, such as a phone note, and nowhere else.","Before you stop or get interrupted, write one line: \"I was doing... next step is...\""]},
      {name:"Emotions and impulses",
       items:[
        "I speak or act quickly and regret it afterwards.",
        "Small frustrations make me upset or irritable very fast.",
        "I spend money on impulse and regret it later.",
        "It takes me a long time to calm down after something upsets me."],
       meaning:"Feelings and reactions come fast and strong, and it takes you time to settle.",
       exp:["Use a 24-hour wait before any non-essential purchase.","Take a 10-second pause and name the feeling before you answer anything heated."]},
      {name:"Switching and finishing",
       items:[
        "I start many projects and leave several unfinished.",
        "I find it hard to stop one activity and move on to the next.",
        "When my plans change, I feel thrown off for a long time.",
        "I lose interest in tasks once the excitement fades."],
       meaning:"You start many projects and finish few, and changes of plan or activity feel hard.",
       exp:["Pick one unfinished project and write what \"done\" looks like. Finish it before starting anything new.","Before switching tasks, write one line on where you stopped and what comes next."]}
    ],
    ctx:[
      {id:"A5", text:"How much do the patterns in this profile get in the way of your daily life?",
       options:["Not at all","A little","Quite a lot","Severely"]},
      {id:"C1", lead:"A few questions about childhood. If you cannot remember, choose \"I do not remember.\"",
       text:"Before about age 12, I had trouble paying attention in class or finishing homework.",
       options:PFREQ.concat(["I do not remember"])},
      {id:"C2", lead:"Thinking back to childhood, how often was this true? You can choose \"I do not remember.\"",
       text:"As a child, I was described as dreamy, forgetful, restless, or \"not living up to my potential.\"",
       options:PFREQ.concat(["I do not remember"])},
      {id:"C3", lead:"Thinking back to childhood, how often was this true? You can choose \"I do not remember.\"",
       text:"Teachers or my report cards mentioned focus, carelessness, or disorganisation.",
       options:PFREQ.concat(["I do not remember"])},
      {id:"C4", text:"These patterns show up in more than one area of my life, such as home, work or school, and with friends.",
       options:["No, only in one area","Yes, in two areas","Yes, in most areas"]},
      {id:"C5", text:"In the last 6 months, I have had a lot of stress, poor sleep, low mood, or anxiety.",
       options:["No","Some","Yes, quite a lot"]}
    ],
    disclaimer:"This profile is a self-reflection tool built by BrainFirst Nigeria. It is not a diagnosis and not a validated clinical test."
  },
  rsd:{
    key:"rsd", name:"Rejection Sensitivity", max:72, followup:false, group:"focus",
    pickTitle:"Rejection Sensitivity",
    pickSub:"24 statements and 3 short questions, about 6 minutes",
    introTitle:"Rejection Sensitivity Profile",
    intro:"This profile maps how rejection, criticism, and feeling left out land for you, and what you tend to do next. It has 24 statements and 3 short questions, and takes about 6 minutes. It is a self-reflection tool. It is not a diagnosis and not a validated clinical test. It cannot tell whether someone has ADHD, anxiety, depression, or something else.",
    stem:"Over the last 6 months, how often has this been true for you?",
    scale:PFREQ,
    tieOrder:[2,0,1,5,3,4],
    areas:[
      {name:"Criticism and feedback",
       items:[
        "A small piece of criticism can ruin my whole day.",
        "When I get feedback at work or school, I hear \"you are not good enough,\" even when it was said kindly.",
        "I replay what someone said to me for hours or days afterwards.",
        "I get defensive or shut down quickly when someone corrects me."],
       meaning:"Even gentle feedback can feel like a verdict on you as a person, and it stays on your mind.",
       exp:["Ask one question before reacting, such as \"What would make this better?\"","Write the feedback down and reread it the next day, separating what was said from what you felt."]},
      {name:"Reading signals",
       items:[
        "If someone replies late or briefly, I worry that I upset them.",
        "I look for signs in people's tone, face, or messages that they are annoyed with me.",
        "I expect people to lose interest in me once they know me properly.",
        "When I am left out of a group chat, event, or plan, it hurts more than I think it should."],
       meaning:"You scan messages and faces for signs of disapproval, and quick replies or silence feel like rejection.",
       exp:["When you notice a worry, write it down along with two other possible explanations.","Wait two hours before sending a follow-up message to check on someone."]},
      {name:"Intensity and the body",
       items:[
        "When I feel rejected, the pain feels sudden and overwhelming.",
        "I feel it in my body, such as a tight chest, a sinking stomach, or heat in my face.",
        "My feelings after rejection are stronger than other people's seem to be.",
        "It takes me a long time to settle after I have been hurt or embarrassed."],
       meaning:"The pain arrives fast and physically, and takes a long time to settle.",
       exp:["Breathe out slowly, longer than you breathe in, for one minute.","Rate the pain from 0 to 10 now and again after 20 minutes, to see that it rises and passes."]},
      {name:"Pulling back and holding back",
       items:[
        "After I feel rejected, I withdraw or go quiet.",
        "When I feel rejected, I lash out or say hurtful things, and I regret it afterwards.",
        "I avoid applying, speaking up, or trying new things because I fear being judged.",
        "I try very hard to please people so that they do not reject me."],
       meaning:"You withdraw, lash out, or avoid trying new things to protect yourself.",
       exp:["Write your reply but wait an hour before sending it.","Pick one safe person to tell what happened, instead of keeping it to yourself."]},
      {name:"Closeness and relationships",
       items:[
        "I find it hard to say no or share my real opinion for fear of upsetting someone.",
        "I need a lot of reassurance that people still care about me.",
        "I pull away from, or end, relationships first so that I will not be the one who gets hurt.",
        "I argue or criticise first, to get ahead of being criticised myself."],
       meaning:"You over-please, seek reassurance, or pull away first, which makes real closeness harder.",
       exp:["Say one small honest \"no\" or opinion each week.","Ask directly for what you need, instead of testing whether someone cares."]},
      {name:"How I see myself afterwards",
       items:[
        "After being rejected, I feel like a failure or not good enough.",
        "I feel ashamed for days after a small mistake in front of other people.",
        "After a setback, I tell myself harsh things such as \"I always mess up.\"",
        "I find it hard to believe praise or reassurance from others."],
       meaning:"After a hurt, harsh self-talk and shame take over, and praise is hard to believe.",
       exp:["Next to each harsh thought, write one fact that does not fit it.","Keep a note on your phone of praise and wins, and read it after a hard day."]}
    ],
    ctx:[
      {id:"A3", text:"How much does the pain of rejection or criticism get in the way of your daily life?",
       options:["Not at all","A little","Quite a lot","Severely"]},
      {id:"A4", text:"Have you ever been assessed for ADHD?",
       options:["No","Yes and diagnosed","Yes and not diagnosed","I am not sure"]},
      {id:"C5", lead:"Think of the last time you felt rejected, criticised, or left out.",
       text:"How long did it take before you felt okay again?",
       options:["Minutes","A few hours","About a day","Several days","Longer than a week"]}
    ],
    disclaimer:"This profile is a self-reflection tool built by BrainFirst Nigeria. It is not a diagnosis and not a validated clinical test."
  }
};
// The two profiles are scored by area, so flatten each area's four statements into one item list.
["att","rsd"].forEach(function(k){ SCREENERS[k].items = SCREENERS[k].areas.reduce(function(a,x){return a.concat(x.items);},[]); });

const ATT_BANDS = ["Rarely a challenge","Sometimes a challenge","Often a challenge"];
const ATT_NOTES = [
  "Your answers show patterns that are commonly seen in ADHD, and they appear long-standing and wide-ranging. That is a good reason to consider a proper assessment with a psychiatrist. This profile is not a diagnosis.",
  "Your answers show real difficulties, but they do not clearly point to one cause. Stress, sleep, mood, anxiety, and other things can produce similar patterns. A conversation with a professional can help sort this out.",
  "Your answers do not show strong patterns right now. If something still feels hard, trust that and talk to someone."
];
const ATT_C5_LINE = "You also reported a lot of stress, poor sleep, low mood, or anxiety. These can cause the same kinds of difficulty, so they should be looked at as well.";
const RSD_BANDS = ["Rarely a sore point","Sometimes a sore point","Often a sore point"];
const RSD_TOTAL = [
  {max:17, label:"Low"},
  {max:35, label:"Moderate"},
  {max:53, label:"High"},
  {max:72, label:"Very high"}
];
const RSD_NOTES = {
  Low:"Your answers do not show strong rejection sensitivity right now. Being hurt by rejection is human. If something still feels heavy, trust that and talk to someone.",
  Moderate:"Rejection and criticism hurt you more than you would like at times. That is common, and there is a lot you can do about it.",
  High:"Your answers show a strong pattern of pain after rejection or criticism. Many people with ADHD describe this, but it also appears with anxiety, low self-esteem, painful past experiences, and low mood. It is worth talking through, and an assessment can help sort out the causes."
};
const RSD_STYLES = [
  {name:"Pull away",        idx:[12,14,18], look:"Going quiet, avoiding, or leaving first",
   tip:"Instead of disappearing, send a short message such as \"I need a little time. I will reply tomorrow.\""},
  {name:"Push back",        idx:[3,13,19],  look:"Getting defensive, lashing out, or criticising first",
   tip:"Pause for ten seconds and say, \"Can I come back to this?\" Come back within a day."},
  {name:"Please and appease", idx:[15,16,17], look:"Over-pleasing, not saying no, needing reassurance",
   tip:"Practise one small boundary each week. Notice how often fear, not preference, is driving your yes."}
];
const SAFETY_LINE = "If you feel overwhelmed, hopeless, or unsafe, please tell someone you trust today and go to the nearest hospital emergency department. BrainFirst Nigeria is not an emergency service.";

const ADHD_TAIL = "The Attention and Executive Function profile is part of this check-in. Choose Start again to take it.";
const ADHD = {
  gad:"Restlessness, trouble relaxing, irritability, and constant worry can come from anxiety, from ADHD, or from both. They often occur together and can look alike. If your attention, follow-through, or time management also feel hard, it may help to look at the fuller picture.",
  phq:"Low energy, trouble concentrating, and feeling like a failure can come from depression, from ADHD, or from both, and the two can look alike. A professional can help sort out which is which.",
  rse:"Many adults who have struggled with focus, follow-through, or time for years describe a long history of being called lazy or careless. That can wear down how a person sees themselves. If this sounds familiar, looking more closely at your attention and follow-through may help.",
  all:"Anxiety, low mood, and low self-esteem can come with ADHD, or can look like it. If focus, follow-through, time, or feeling overwhelmed are also hard for you, it may help to look at your attention more closely."
};

const CONSENT_TEXT = "I understand this is not a diagnosis. My answers are scored on my device. This page does not save them or send them anywhere, and nobody else can see them.";

/* ============================================================
   APP
   ============================================================ */
const box = document.getElementById("ciBox");
const app = document.getElementById("ciApp");
const progressWrap = document.getElementById("ciProgressWrap");
const bar = document.getElementById("ciBar");
const barFill = document.getElementById("ciBarFill");
const barLabel = document.getElementById("ciBarLabel");
if(!box || !app) return;

const dep0 = CONFIG.depressionEnabled;
const introEl = document.getElementById("ciIntro");
if(introEl){
  introEl.textContent = "A free check-in with short assessments on anxiety, self-esteem, " + (dep0?"low mood, ":"") +
    "attention and executive function, and rejection sensitivity. Take one or several, and see all your results in one place. " +
    "It is not a diagnosis. Your answers are private, and you can stop at any time.";
}

let state;
let lastPick = []; // remembers which assessments were ticked if the person goes back
let started = false; // the first screen renders silently so the page does not jump on load
function reset(){
  state = {mode:null, order:[], answers:{gad:[], rse:[], phq:[], att:[], rsd:[]}, follow:{gad:null, phq:null}, ctx:{att:{}, rsd:{}}, steps:[], i:0};
}
reset();

const $ = (sel,root)=> (root||document).querySelector(sel);
function el(html){const t=document.createElement("template");t.innerHTML=html.trim();return t.content.firstElementChild;}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function linkAttrs(url){return /^https?:/i.test(url)?' target="_blank" rel="noopener"':"";}

function show(node,focusSel){
  app.replaceChildren(node);
  if(started){
    const top = box.getBoundingClientRect().top;
    if(top < 80 || top > window.innerHeight*0.6) box.scrollIntoView({block:"start"});
    const f = focusSel ? node.querySelector(focusSel) : node.querySelector(".ci-title,.ci-sub,.ci-qtext,.ci-safety");
    if(f){f.setAttribute("tabindex","-1");f.focus({preventScroll:true});}
  }
  started = true;
}
function setProgress(pct,label){
  progressWrap.hidden=false;
  const p=Math.round(pct);
  barFill.style.width=p+"%";
  bar.setAttribute("aria-valuenow",p);
  barLabel.textContent=label||"";
}
function hideProgress(){progressWrap.hidden=true;}

/* ---------- Scoring ---------- */
function itemScore(key,idx){
  const a = state.answers[key][idx];
  if(a===undefined||a===null) return 0;
  if(key==="rse"){
    // a = 0..3 index into AGREE (0 = Strongly agree)
    return SCREENERS.rse.items[idx].rev ? a : 3 - a;
  }
  return a;
}
function total(key){
  return SCREENERS[key].items.reduce((s,_,i)=>s+itemScore(key,i),0);
}
function bandFor(key,score){
  return BANDS[key].find(b=>score<=b.max);
}

/* ---------- Steps ---------- */
function buildSteps(){
  const steps=[];
  state.order.forEach(key=>{
    steps.push({type:"intro",key});
    SCREENERS[key].items.forEach((_,idx)=>steps.push({type:"q",key,idx}));
    if(SCREENERS[key].followup) steps.push({type:"follow",key});
    if(SCREENERS[key].ctx) SCREENERS[key].ctx.forEach((_,idx)=>steps.push({type:"ctx",key,idx}));
  });
  state.steps=steps;
}
function stepActive(s){
  if(s.type==="follow") return total(s.key)>0; // follow-up only if any problem was checked
  return true;
}
function nextIndex(from){
  let i=from+1;
  while(i<state.steps.length && !stepActive(state.steps[i])) i++;
  return i;
}
function prevIndex(from){
  let i=from-1;
  while(i>=0 && !stepActive(state.steps[i])) i--;
  return i;
}
function questionCounts(){
  const active=state.steps.filter(s=>s.type!=="intro" && stepActive(s));
  const done=state.steps.slice(0,state.i).filter(s=>s.type!=="intro" && stepActive(s)).length;
  return {done,total:active.length};
}

/* ---------- Screens ---------- */
function screenConsent(){
  hideProgress();
  const n = el(`
  <section>
    <div class="ci-panel">
      <h3 class="ci-sub">Before you start</h3>
      <p>We do not ask for your name or contact details. Your answers are scored on your device and are not saved or sent anywhere.</p>
      <div class="ci-check">
        <input type="checkbox" id="ciConsent">
        <label for="ciConsent">${esc(CONSENT_TEXT)}</label>
      </div>
      <button type="button" class="ci-btn ci-btn-primary" id="ciGo" disabled>Continue</button>
    </div>
  </section>`);
  const cb=$("#ciConsent",n), go=$("#ciGo",n);
  cb.addEventListener("change",()=>go.disabled=!cb.checked);
  go.addEventListener("click",screenChoice);
  show(n,".ci-sub");
}

function availableKeys(){
  return CONFIG.depressionEnabled ? ["gad","rse","phq","att","rsd"] : ["gad","rse","att","rsd"];
}

function screenChoice(){
  hideProgress();
  const keys=availableKeys();
  const groups=[{id:"mind",title:"Mind and mood"},{id:"focus",title:"Focus fragmentation"}];
  let html=`
  <section>
    <h3 class="ci-title">What would you like to check?</h3>
    <p class="ci-lead">Tick one, or tick several and take them together. All your results come out in one place at the end.</p>`;
  groups.forEach(g=>{
    const ks=keys.filter(k=>SCREENERS[k].group===g.id);
    if(!ks.length) return;
    html+=`<fieldset><legend class="ci-group">${esc(g.title)}</legend><div class="ci-picklist">`+
      ks.map(k=>`<div class="ci-pick"><input type="checkbox" id="ciPk-${k}" value="${k}"><label for="ciPk-${k}"><div><b>${esc(SCREENERS[k].pickTitle)}</b><span>${esc(SCREENERS[k].pickSub)}</span></div></label></div>`).join("")+
      `</div></fieldset>`;
  });
  html+=`
    <div class="ci-actions">
      <button type="button" class="ci-btn ci-btn-secondary" id="ciBack">Back</button>
      <button type="button" class="ci-btn ci-btn-secondary" id="ciSelAll">Select all</button>
      <button type="button" class="ci-btn ci-btn-primary ci-grow" id="ciStart" disabled>Start</button>
    </div>
  </section>`;
  const n=el(html);
  const boxes=[...n.querySelectorAll('input[type=checkbox]')];
  const start=$("#ciStart",n), all=$("#ciSelAll",n);
  boxes.forEach(b=>{ b.checked = lastPick.includes(b.value); });
  function sync(){
    const c=boxes.filter(b=>b.checked).length;
    start.disabled = c===0;
    start.textContent = c>1 ? `Start (${c} selected)` : "Start";
    all.textContent = c===boxes.length ? "Clear all" : "Select all";
  }
  boxes.forEach(b=>b.addEventListener("change",sync));
  all.addEventListener("click",()=>{
    const every=boxes.every(b=>b.checked);
    boxes.forEach(b=>b.checked=!every);
    sync();
  });
  start.addEventListener("click",()=>{
    const order=keys.filter(k=>boxes.find(b=>b.value===k).checked);
    if(!order.length) return;
    lastPick=order;
    startFlow(order.length===keys.length?"all":(order.length>1?"some":"one"),order);
  });
  $("#ciBack",n).addEventListener("click",screenConsent);
  sync();
  show(n,".ci-title");
}

function startFlow(mode,order){
  reset();
  state.mode=mode; state.order=order;
  buildSteps();
  state.i=0;
  render();
}

function render(){
  if(state.i>=state.steps.length) return screenResults();
  const s=state.steps[state.i];
  if(s.type==="intro") return screenIntro(s);
  if(s.type==="follow") return screenFollow(s);
  if(s.type==="ctx") return screenCtx(s);
  return screenQuestion(s);
}

function screenIntro(s){
  const sc=SCREENERS[s.key];
  const {done,total:tot}=questionCounts();
  setProgress(tot?done/tot*100:0, tot?`${done} of ${tot} answered`:"");
  const n=el(`
  <section>
    <h3 class="ci-title">${esc(sc.introTitle)}</h3>
    <p class="ci-lead">${esc(sc.intro)}</p>
    <div class="ci-actions">
      <button type="button" class="ci-btn ci-btn-secondary" id="ciBack">Back</button>
      <button type="button" class="ci-btn ci-btn-primary ci-grow" id="ciNext">Start</button>
    </div>
  </section>`);
  $("#ciNext",n).addEventListener("click",()=>{state.i=nextIndex(state.i);render();});
  $("#ciBack",n).addEventListener("click",()=>{
    const p=prevIndex(state.i);
    if(p<0) screenChoice(); else {state.i=p;render();}
  });
  show(n,".ci-title");
}

function optionsHTML(name,labels,selected){
  return labels.map((l,i)=>`
    <div class="ci-opt">
      <input type="radio" name="${name}" id="${name}-${i}" value="${i}" ${selected===i?"checked":""}>
      <label for="${name}-${i}">${esc(l)}</label>
    </div>`).join("");
}

function screenQuestion(s){
  const sc=SCREENERS[s.key];
  const {done,total:tot}=questionCounts();
  setProgress(done/tot*100,`Question ${done+1} of ${tot}`);
  const item = s.key==="rse" ? sc.items[s.idx].t : sc.items[s.idx];
  const labels = sc.scale || (s.key==="rse" ? AGREE : FREQ);
  const sel = state.answers[s.key][s.idx];
  const lead = sc.stem ? `<span class="ci-qlead">${esc(sc.stem)}</span>` : "";
  const n=el(`
  <section>
    <fieldset>
      <legend>${lead}<span class="ci-qtext">${esc(item)}</span></legend>
      <div class="ci-opts">${optionsHTML("ciq",labels,sel)}</div>
    </fieldset>
    <div class="ci-actions">
      <button type="button" class="ci-btn ci-btn-secondary" id="ciBack">Back</button>
      <button type="button" class="ci-btn ci-btn-primary ci-grow" id="ciNext" ${sel===undefined?"disabled":""}>Next</button>
    </div>
  </section>`);
  const next=$("#ciNext",n);
  n.querySelectorAll("input[name=ciq]").forEach(r=>r.addEventListener("change",()=>{
    state.answers[s.key][s.idx]=Number(r.value);
    next.disabled=false;
  }));
  next.addEventListener("click",()=>{state.i=nextIndex(state.i);render();});
  $("#ciBack",n).addEventListener("click",()=>{state.i=prevIndex(state.i);render();});
  show(n,".ci-qtext");
}

function screenFollow(s){
  const {done,total:tot}=questionCounts();
  setProgress(done/tot*100,`Question ${done+1} of ${tot}`);
  const sel=state.follow[s.key];
  const n=el(`
  <section>
    <fieldset>
      <legend><span class="ci-qtext">${esc(FOLLOWUP)}</span></legend>
      <div class="ci-opts">${optionsHTML("cif",DIFFICULTY,sel)}</div>
    </fieldset>
    <div class="ci-actions">
      <button type="button" class="ci-btn ci-btn-secondary" id="ciBack">Back</button>
      <button type="button" class="ci-btn ci-btn-primary ci-grow" id="ciNext" ${sel===null?"disabled":""}>Next</button>
    </div>
  </section>`);
  const next=$("#ciNext",n);
  n.querySelectorAll("input[name=cif]").forEach(r=>r.addEventListener("change",()=>{state.follow[s.key]=Number(r.value);next.disabled=false;}));
  next.addEventListener("click",()=>{state.i=nextIndex(state.i);render();});
  $("#ciBack",n).addEventListener("click",()=>{state.i=prevIndex(state.i);render();});
  show(n,".ci-qtext");
}

function screenCtx(s){
  const sc=SCREENERS[s.key], q=sc.ctx[s.idx];
  const {done,total:tot}=questionCounts();
  setProgress(done/tot*100,`Question ${done+1} of ${tot}`);
  const sel=state.ctx[s.key][q.id];
  const lead=q.lead?`<span class="ci-qlead">${esc(q.lead)}</span>`:"";
  const n=el(`
  <section>
    <fieldset>
      <legend>${lead}<span class="ci-qtext">${esc(q.text)}</span></legend>
      <div class="ci-opts">${optionsHTML("cic",q.options,sel)}</div>
    </fieldset>
    <div class="ci-actions">
      <button type="button" class="ci-btn ci-btn-secondary" id="ciBack">Back</button>
      <button type="button" class="ci-btn ci-btn-primary ci-grow" id="ciNext" ${sel===undefined?"disabled":""}>Next</button>
    </div>
  </section>`);
  const next=$("#ciNext",n);
  n.querySelectorAll("input[name=cic]").forEach(r=>r.addEventListener("change",()=>{
    state.ctx[s.key][q.id]=Number(r.value);
    next.disabled=false;
  }));
  next.addEventListener("click",()=>{state.i=nextIndex(state.i);render();});
  $("#ciBack",n).addEventListener("click",()=>{state.i=prevIndex(state.i);render();});
  show(n,".ci-qtext");
}

/* ---------- Results ---------- */
function safetyListHTML(){
  const items=[CONFIG.emergencyNumber,CONFIG.crisisLine,CONFIG.hospitalDetails]
    .map(function(x){return String(x||'').trim();})
    .filter(function(x){return x && x.charAt(0)!=='[';});
  return items.length ? '<ul>'+items.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>' : '';
}
function safetyHTML(){
  return `
  <div class="ci-safety" id="ciSafety" role="region" aria-label="Support message">
    <h3>Please read this first</h3>
    <p>You answered that you have had thoughts of being better off dead, or of hurting yourself. Thank you for being honest. These thoughts are a sign of real pain, and you deserve support with them.</p>
    <p>Please tell someone you trust today, such as a family member, a friend, or a faith leader, and ask them to stay with you. If you think you might act on these thoughts, go to the nearest hospital emergency department or call emergency services now.</p>
    ${safetyListHTML()}
    <p style="margin:0">BrainFirst Nigeria is not an emergency service. You can also contact us at ${esc(CONFIG.contactDetails)}.</p>
  </div>`;
}

function meterHTML(key,score){
  const bands=BANDS[key];
  const idx=bands.findIndex(b=>score<=b.max);
  return `<div class="ci-meter" aria-hidden="true">${bands.map((_,i)=>`<i class="${i<=idx?"on":""}"></i>`).join("")}</div>`;
}

function flagged(key,score){
  const sc=SCREENERS[key];
  return sc.flagAt!==undefined ? score>=sc.flagAt : score<=sc.flagBelow;
}

function lc(t){return t.charAt(0).toLowerCase()+t.slice(1);}
function ctxVal(key,id){return state.ctx[key][id];}
function meterN(idx,n){
  let h="";
  for(let i=0;i<n;i++) h+=`<i class="${i<=idx?"on":""}"></i>`;
  return `<div class="ci-meter" aria-hidden="true">${h}</div>`;
}
function ulHTML(arr){return `<ul class="ci-ul">${arr.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;}
function profileHTML(rows,labels,max){
  return `<ul class="ci-plist">`+rows.map(r=>`
    <li class="ci-prow">
      <div class="ci-prow-top"><span class="ci-pname">${esc(r.name)}</span><span class="ci-pscore">${r.score}<small> / ${max}</small></span></div>
      ${meterN(r.band,3)}
      <p class="ci-pband">${esc(labels[r.band])}</p>
    </li>`).join("")+`</ul>`;
}
function safetyNoteHTML(){
  return `<div class="ci-note"><p>${esc(SAFETY_LINE)}</p>${safetyListHTML()}</div>`;
}

// Four statements per area, scored 0 to 12: 0-3 / 4-7 / 8-12.
function areaScores(key){
  return SCREENERS[key].areas.map((a,ai)=>{
    const vals=a.items.map((_,j)=>itemScore(key,ai*4+j));
    const score=vals.reduce((x,y)=>x+y,0);
    return {i:ai, def:a, name:a.name, score, threes:vals.filter(v=>v===3).length, band:score<=3?0:(score<=7?1:2)};
  });
}
// Top two areas: highest score, then more statements scored 3, then the fixed order. Areas below 4 are not called priorities.
function topAreas(key,areas){
  const rank=SCREENERS[key].tieOrder;
  return areas.slice()
    .sort((a,b)=>b.score-a.score || b.threes-a.threes || rank.indexOf(a.i)-rank.indexOf(b.i))
    .slice(0,2).filter(a=>a.score>=4);
}

function attReport(){
  const sc=SCREENERS.att, areas=areaScores("att"), top=topAreas("att",areas);
  const a5=ctxVal("att","A5"), c4=ctxVal("att","C4"), c5=ctxVal("att","C5");
  let child=0;
  ["C1","C2","C3"].forEach(id=>{const v=ctxVal("att",id); if(v!==undefined && v<=3) child+=v;}); // "I do not remember" is not counted
  const often=areas.filter(a=>a.band===2).length;
  const impact=a5>=2;
  let note;
  if(often>=4 && child>=4 && c4>=1 && impact) note=1;
  else if(often<2 && !impact) note=3;
  else note=2;

  const strengths=[];
  areas.filter(a=>a.band===0).sort((a,b)=>a.score-b.score)
    .forEach(a=>strengths.push({head:lc(a.name), line:a.name+" is a relative strength for you."}));
  if(itemScore("att",3)>=2) strengths.push({head:"the ability to focus deeply on things that excite you", line:"You can focus deeply on things that excite you."});
  if(itemScore("att",7)>=2) strengths.push({head:"delivering under pressure", line:"You can deliver under pressure. This is useful, but it can be costly, and the experiments below can help."});

  let head = top.length
    ? `Your biggest ${top.length===1?"challenge is":"challenges are"} ${top.map(a=>`<strong>${esc(a.name)}</strong>`).join(" and ")}.`
    : "Your answers do not show a strong challenge in any one area.";
  if(strengths.length) head+=` Your strengths include ${esc(strengths[0].head)}.`;

  let h=`<div class="ci-result"><div class="ci-head"><h4>${esc(sc.name)}</h4></div><p class="ci-headline">${head}</p>`;
  h+=`<h5 class="ci-rh">Your profile</h5>`+profileHTML(areas,ATT_BANDS,12);
  if(strengths.length) h+=`<h5 class="ci-rh">Strengths to protect</h5>`+ulHTML(strengths.map(x=>x.line));
  if(top.length){
    h+=`<h5 class="ci-rh">Your ${top.length===1?"priority":"two priorities"}</h5>`;
    top.forEach(a=>{h+=`<div class="ci-block"><h6>${esc(a.name)}</h6><p>${esc(a.def.meaning)}</p>${ulHTML(a.def.exp)}</div>`;});
  }
  h+=`<h5 class="ci-rh">The ADHD pattern note</h5><p class="ci-p">${esc(ATT_NOTES[note-1])}</p>`;
  if(c5===2) h+=`<p class="ci-p">${esc(ATT_C5_LINE)}</p>`;
  if(top.length){
    h+=`<h5 class="ci-rh">Your two-week plan</h5>`+ulHTML([
      `Week 1: do the two experiments for ${top[0].name}.`,
      top[1] ? `Week 2: keep going, and add the two experiments for ${top[1].name}.` : "Week 2: keep going with the same two experiments.",
      "Each evening, write one line about what worked."
    ]);
  }
  h+=`<h5 class="ci-rh">When to see a professional</h5><p class="ci-p">If you have a lot of stress, low mood, anxiety, or poor sleep, or if your difficulties are costing you a lot, a psychiatrist or doctor can assess you.</p>`;
  h+=safetyNoteHTML();
  h+=`<p class="ci-disc">${esc(sc.disclaimer)}</p></div>`;
  return {html:h, flagged:note!==3};
}

function rsdReport(){
  const sc=SCREENERS.rsd, areas=areaScores("rsd"), top=topAreas("rsd",areas);
  const grand=total("rsd");
  const tb=RSD_TOTAL.findIndex(b=>grand<=b.max), tband=RSD_TOTAL[tb].label;
  const noteText = RSD_NOTES[tband==="Very high"?"High":tband];
  const a3=ctxVal("rsd","A3"), a4=ctxVal("rsd","A4"), c5=ctxVal("rsd","C5");

  // Reaction style: three statements per style, 0 to 9.
  const styles=RSD_STYLES.map(x=>Object.assign({},x,{score:x.idx.reduce((t,i)=>t+itemScore("rsd",i),0)}));
  const ranked=styles.slice().sort((a,b)=>b.score-a.score);
  let main=[];
  if(ranked[0].score>3) main = (ranked[0].score-ranked[1].score<=1) ? [ranked[0],ranked[1]] : [ranked[0]];
  const styleName = main.length ? main.map(x=>x.name).join(" and ") : "";
  const styleSentence = !main.length ? "You do not show a strong reaction style right now."
    : main.length===2 ? `Your main reaction style is a mix of ${esc(main[0].name)} and ${esc(main[1].name)}.`
    : `Your main reaction style is ${esc(main[0].name)}.`;

  let head = top.length
    ? `Rejection and criticism hurt most for you in ${top.map(a=>`<strong>${esc(a.name)}</strong>`).join(" and ")}.`
    : "Your answers do not show a strong sore point in any one area.";
  head+=" "+styleSentence;

  let h=`<div class="ci-result"><div class="ci-head"><h4>${esc(sc.name)}</h4></div><p class="ci-headline">${head}</p>`;
  h+=`<h5 class="ci-rh">Your profile</h5>`+profileHTML(areas,RSD_BANDS,12);
  h+=`<p class="ci-band" style="margin-top:14px">Overall pattern: ${esc(tband)}</p>${meterN(tb,4)}<p class="ci-p">${esc(noteText)}</p>`;

  h+=`<h5 class="ci-rh">What is happening</h5>
      <p class="ci-p">Some people feel rejection very sharply. Many people in the ADHD community call this rejection sensitive dysphoria, or RSD. It is not an official diagnosis. It is a pattern, not a flaw.</p>`;
  if(main.length) h+=`<p class="ci-p">${main.map(x=>esc(x.name)+" means "+esc(lc(x.look))+".").join(" ")}</p>`;

  if(top.length || main.length){
    h+=`<h5 class="ci-rh">Your tools</h5>`;
    top.forEach(a=>{h+=`<div class="ci-block"><h6>${esc(a.name)}</h6><p>${esc(a.def.meaning)}</p>${ulHTML(a.def.exp)}</div>`;});
    if(main.length) h+=`<div class="ci-block"><h6>For your reaction style</h6>${ulHTML(main.map(x=>x.tip))}</div>`;
  }

  const rarely=areas.filter(a=>a.band===0);
  h+=`<h5 class="ci-rh">What is true about you</h5>
      <p class="ci-p">Feeling things strongly can also mean you notice other people's feelings, care about doing well, and take relationships seriously. Those are real strengths when the pain does not run the show.</p>`;
  if(rarely.length) h+=`<p class="ci-p">${rarely.map(a=>esc(a.name)+" is rarely a sore point for you.").join(" ")}</p>`;

  if(top.length){
    const tips = main.length ? " and the tip for your reaction style" : "";
    h+=`<h5 class="ci-rh">Your two-week plan</h5>`+ulHTML([
      `Week 1: do the two experiments for ${top[0].name}${tips}.`,
      top[1] ? `Week 2: keep going, and add the two experiments for ${top[1].name}.` : "Week 2: keep going with the same experiments.",
      "Each evening, write one line about what worked."
    ]);
  }

  const lines=[];
  const hasAtt=state.order.includes("att"), bothMood=state.order.includes("gad")&&state.order.includes("rse");
  if(tb>=2 && (a4===0||a4===3) && !hasAtt) lines.push("You may find it useful to take an ADHD self-assessment, such as the Attention and Executive Function Profile. It is part of this check-in: choose Start again to take it.");
  if(tb>=2) lines.push(bothMood ? "Your anxiety and self-esteem results above can show whether those are part of the picture."
                                : "The anxiety and self-esteem checks in this same check-in can show whether those are part of the picture. Choose Start again to take them.");
  if(a3===3 || c5===4) lines.push("The pain you describe has lasted a long time and is getting in the way of your life. Please consider speaking with a doctor or psychiatrist soon.");
  h+=`<h5 class="ci-rh">When to get more help</h5>`;
  if(lines.length) h+=lines.map(l=>`<p class="ci-p">${esc(l)}</p>`).join("");
  else h+=`<p class="ci-p">If the hurt stays heavy or starts to get in the way of your life, talking to a doctor, counsellor, or psychiatrist can help.</p>`;
  h+=safetyNoteHTML();
  h+=`<p class="ci-disc">${esc(sc.disclaimer)}</p></div>`;
  return {html:h, flagged:tb>=2};
}

// Optional explanatory paragraph for the mood checks, shown above the Book a call button.
function bridgeText(){
  const o=state.order;
  const mood=o.filter(k=>k==="gad"||k==="rse"||k==="phq");
  if(!mood.length || o.includes("att")) return "";
  let base="";
  if(o.length>1) base=ADHD.all;
  else {
    const k=mood[0], s=total(k);
    if(k==="gad" || (k==="phq" && s>=5) || (k==="rse" && s<=14)) base=ADHD[k];
  }
  return base ? base+" "+ADHD_TAIL : "";
}

// The only link on the results page.
function callHTML(extra){
  return `
  <div class="ci-bridge">
    ${extra?`<p>${esc(extra)}</p>`:""}
    <p>If you would like to understand your results further, you can book a call with BrainFirst Nigeria.</p>
    <div class="ci-actions">
      <a class="ci-btn ci-btn-primary" href="${esc(CONFIG.bookCallUrl)}"${linkAttrs(CONFIG.bookCallUrl)}>Book a call</a>
    </div>
  </div>`;
}

function screenResults(){
  hideProgress();
  const scores={};
  state.order.forEach(k=>scores[k]=total(k));
  const showSafety = state.order.includes("phq") && state.answers.phq[8]>=1;
  const reports={};

  let html="<section>";
  if(showSafety) html+=safetyHTML();
  html+=`<h3 class="ci-title" id="ciRh">Your results</h3>`;
  html+=`<p class="ci-lead">These results describe what you reported. They are not a diagnosis.</p>`;

  state.order.forEach(k=>{
    if(k==="att"){ reports.att=attReport(); html+=reports.att.html; return; }
    if(k==="rsd"){ reports.rsd=rsdReport(); html+=reports.rsd.html; return; }
    const sc=SCREENERS[k], s=scores[k], b=bandFor(k,s);
    html+=`
    <div class="ci-result">
      <div class="ci-head">
        <h4>${esc(sc.name)}</h4>
        <div class="ci-score">${s}<small> / ${sc.max}</small></div>
      </div>
      <p class="ci-band">${esc(b.label)}</p>
      ${meterHTML(k,s)}
      <p class="ci-text">${esc(b.text)}</p>
      <p class="ci-disc">${esc(sc.disclaimer)}</p>
    </div>`;
  });

  if(state.order.length>1){
    const names={gad:"anxiety",rse:"self-esteem",phq:"low mood",att:"attention and executive function",rsd:"rejection sensitivity"};
    const flags=state.order.filter(k=> reports[k] ? reports[k].flagged : flagged(k,scores[k]));
    let line;
    if(flags.length===0) line="Your answers did not point to strong patterns in these areas. If something still feels off, trust that, and talk to someone.";
    else if(flags.length===1) line=`Your answers point to one area worth attention: ${names[flags[0]]}. Read its result above, and consider talking to someone about it.`;
    else line="Your answers point to more than one area of strain. That is common, and these things often affect each other. It is worth talking it through with a professional so the whole picture can be understood. Nothing here is a diagnosis.";
    html+=`<div class="ci-summary"><p>${esc(line)}</p></div>`;
  }

  html+=callHTML(bridgeText());

  html+=`
    <div class="ci-panel">
      <h3 class="ci-sub">Next steps</h3>
      <p>If any result felt true for you, consider sharing it with a counsellor or doctor. Your results are not saved, so you can print this page or take a screenshot if you want to keep them.</p>
      <div class="ci-actions" style="margin-top:20px">
        <button type="button" class="ci-btn ci-btn-primary" id="ciPrint">Print or save these results</button>
        <button type="button" class="ci-btn ci-btn-secondary" id="ciAgain">Start again</button>
      </div>
      <p class="ci-disc">${state.order.length>1?"This check-in does not diagnose any condition. Only a qualified professional can do that.":"This screener does not diagnose any condition. Only a qualified professional can do that."}</p>
    </div>
  </section>`;

  const n=el(html);
  $("#ciPrint",n).addEventListener("click",()=>{document.body.classList.add("ci-printing");window.print();});
  $("#ciAgain",n).addEventListener("click",()=>{reset();screenConsent();});
  show(n, showSafety?"#ciSafety":"#ciRh");
}

window.addEventListener("afterprint",()=>document.body.classList.remove("ci-printing"));

screenConsent();
})();

// Floating check-in button: visible everywhere except while the check-in itself is on screen
(function(){
  var f=document.getElementById('ciFloat'), sec=document.getElementById('check-in');
  if(!f||!sec||!('IntersectionObserver' in window)) return;
  new IntersectionObserver(function(e){ f.classList.toggle('is-hidden', e[0].isIntersecting); },{threshold:0.2}).observe(sec);
})();
