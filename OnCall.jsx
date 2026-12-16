import React, { useState, useEffect, useRef, useId } from 'react';
import { supabase } from './supabaseClient.js';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
import {
  Activity, MessageSquare, Timer, Trees, Brain, Trophy, FolderOpen, Shield, Megaphone, Sparkles,
  UserRound, LogOut, Sun, Moon, Play, Pause, RotateCcw, Send, Plus, Trash2, Download, Lock, Check, Clock,
} from 'lucide-react';

// ===================== SETTINGS =====================
const MANAGER_EMAIL = 'nalmh24.idris28@gmail.com';
const YEARS = ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Year 6', 'Internship'];
const STORE_KEY = 'oncall-v2';
const CATEGORIES = ['Summary', 'Lecture Slides', 'Practice Questions'];

const PERMS = {
  announce: 'Post & delete announcements',
  manageFiles: 'Delete any file',
  createGroups: 'Create study groups',
  manageChat: 'Delete messages & groups',
  manageQuiz: 'Edit quizzes & cases',
  manageCurriculum: 'Edit blocks & subjects',
};

// Built-in browser dialogs are blocked on some hosts, so deleting asks for a second tap instead.
let armed = { key: '', at: 0 };
function sure(key) {
  if (armed.key === key && Date.now() - armed.at < 4000) return true;
  armed = { key, at: Date.now() };
  const note = document.createElement('div');
  note.textContent = 'اضغط مرة ثانية للتأكيد • Tap again to confirm';
  note.setAttribute('role', 'status');
  note.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#e11d48;color:#fff;padding:10px 16px;border-radius:12px;z-index:99;font:700 13px sans-serif;max-width:90vw';
  document.body.appendChild(note);
  setTimeout(() => note.remove(), 3000);
  return false;
}

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// Example blocks only. The manager replaces them with the real ones inside the app.
const seedCurriculum = () =>
  Object.fromEntries(
    YEARS.map((y) => [
      y,
      y === 'Internship'
        ? [{ id: uid(), name: 'Rotations', subjects: ['Internal Medicine', 'Surgery', 'Pediatrics', 'OB/GYN', 'Emergency'] }]
        : [
            { id: uid(), name: 'Block 1', semester: 'Semester 1', subjects: ['Subject 1', 'Subject 2'] },
            { id: uid(), name: 'Block 2', semester: 'Semester 2', subjects: ['Subject 1', 'Subject 2'] },
          ],
    ])
  );

const seed = () => ({
  version: 3,
  cities: CITIES,
  pets: PETS,
  users: [],
  settings: { appName: 'ON CALL', tagline: 'Clinical Study & Focus Hub' },
  curriculum: seedCurriculum(),
  roles: [
    { id: 'student', name: 'Student', color: '#38bdf8', perms: ['upload', 'createGroups'] },
    { id: 'leader', name: 'Batch Leader', color: '#f59e0b', perms: ['upload', 'createGroups', 'announce'] },
    { id: 'mod', name: 'Moderator', color: '#a78bfa', perms: ['upload', 'createGroups', 'manageChat', 'manageFiles'] },
  ],
  announcements: [
    { id: 'a1', title: 'Welcome to ON CALL', body: 'Start a focus session and grow your first tree.', year: 'All Years', author: 'Manager' },
  ],
  groups: [{ id: 'general', name: 'General', year: 'All Years' }],
  messages: {},
  files: [],
  quizzes: [
    { id: 'q1', questionAr: 'تخطيط القلب يظهر ارتفاع ST في القنوات II, III, aVF. أي شريان هو الأكثر عرضة للانسداد؟', subject: 'Cardiology', question: 'ST elevation in leads II, III and aVF. Which artery is most likely occluded?', a: 'Left anterior descending', b: 'Right coronary artery', c: 'Left circumflex', d: 'Left main', answer: 'B', explanation: 'An inferior MI is usually caused by right coronary artery occlusion.', points: 25 },
    { id: 'q2', questionAr: 'ارتجاع مزمن: خلايا كأسية تحل محل الظهارة الحرشفية أسفل المريء. ما هذا التكيف؟', subject: 'Pathology', question: 'Chronic GERD: goblet cells replace squamous epithelium in the lower esophagus. What is this?', a: 'Dysplasia', b: 'Intestinal metaplasia (Barrett)', c: 'Caseous necrosis', d: 'Hyperplasia', answer: 'B', explanation: 'Barrett esophagus is intestinal metaplasia caused by chronic reflux.', points: 25 },
    { id: 'q3', questionAr: 'شرى وتضيق قصبي بعد دقائق من دواء. أي نوع من فرط الحساسية؟', subject: 'Immunology', question: 'Urticaria and bronchospasm minutes after a drug. Which hypersensitivity type?', a: 'Type I', b: 'Type II', c: 'Type III', d: 'Type IV', answer: 'A', explanation: 'IgE cross-linking causes immediate mast cell degranulation.', points: 25 },
  ],
  trees: [
    { id: 'sakura', name: 'Sakura', nameAr: 'الساكورا', price: 0, petal: '#f9a8d4', deep: '#db2777' },
    { id: 'jacaranda', name: 'Jacaranda', nameAr: 'الجاكرندا', price: 0, petal: '#c4b5fd', deep: '#7c3aed' },
    { id: 'jasmine', name: 'Jasmine', nameAr: 'الياسمين', price: 0, petal: '#ffffff', deep: '#86b6a0' },
    { id: 'rose', name: 'Rose Tree', nameAr: 'شجرة الورد', price: 90, petal: '#fb7185', deep: '#be123c' },
    { id: 'golden', name: 'Golden Shower', nameAr: 'الخيار شنبر', price: 140, petal: '#fde047', deep: '#d97706' },
    { id: 'olive', name: 'Ancient Olive', nameAr: 'شجرة الزيتون', price: 0, petal: '#d9f99d', deep: '#4d7c0f' },
    { id: 'palm', name: 'Date Palm', nameAr: 'النخلة', price: 0, petal: '#fef3c7', deep: '#b45309', shape: 'palm' },
    { id: 'sidr', name: 'Sidr', nameAr: 'السدر', price: 0, petal: '#bef264', deep: '#3f6212' },
    { id: 'talh', name: 'Acacia (Talh)', nameAr: 'الطلح', price: 100, petal: '#fde047', deep: '#4d7c0f', shape: 'acacia' },
    { id: 'juniper', name: 'Juniper (Arar)', nameAr: 'العرعر', price: 130, petal: '#22876a', deep: '#14532d', shape: 'juniper' },
    { id: 'taifrose', name: 'Taif Rose', nameAr: 'ورد الطائف', price: 160, petal: '#f9a8c9', deep: '#c2255c' },
    { id: 'oak', name: 'Clinical Oak', nameAr: 'شجرة البلوط', price: 80, petal: '#86efac', deep: '#15803d' },
    { id: 'maple', name: 'Autumn Maple', nameAr: 'شجرة القيقب', price: 110, petal: '#fdba74', deep: '#c2410c' },
    { id: 'moon', name: 'Moon Blossom', nameAr: 'زهرة القمر', price: 220, petal: '#a5f3fc', deep: '#0e7490' },
  ],
  lands: [
    { id: 'meadow', name: 'Meadow', price: 0, sky: '#38bdf8', grass: '#4ade80' },
    { id: 'oasis', name: 'Oasis', price: 120, sky: '#fb923c', grass: '#facc15' },
    { id: 'sakuraland', name: 'Sakura Garden', price: 200, sky: '#f472b6', grass: '#86efac' },
    { id: 'alula', name: 'AlUla', nameAr: 'العلا', price: 0, sky: '#7cc4f0', grass: '#d99a5b', scene: 'alula' },
    { id: 'taifland', name: 'Taif', nameAr: 'الطائف', price: 100, sky: '#a5b4fc', grass: '#6aa86f', scene: 'taif' },
    { id: 'abhaland', name: 'Abha (Asir)', nameAr: 'أبها', price: 150, sky: '#94c5e8', grass: '#4f9e6b', scene: 'abha' },
    { id: 'ahsaland', name: 'Al-Ahsa Oasis', nameAr: 'واحة الأحساء', price: 180, sky: '#8fd3f4', grass: '#7fb24a', scene: 'oasis' },
    { id: 'diriyah', name: 'Diriyah', nameAr: 'الدرعية', price: 220, sky: '#fbbf77', grass: '#c99558', scene: 'diriyah' },
    { id: 'farasan', name: 'Farasan Islands', nameAr: 'جزر فرسان', price: 260, sky: '#67d3ee', grass: '#f1d9a0', scene: 'sea' },
    { id: 'khali', name: "Rub' al Khali", nameAr: 'الربع الخالي', price: 300, sky: '#f59e6b', grass: '#e2a355', scene: 'dunes' },
    { id: 'riverbank', name: 'Blue Riverbank', price: 240, sky: '#2dd4bf', grass: '#34d399' },
    { id: 'summit', name: 'Alpine Summit', price: 320, sky: '#60a5fa', grass: '#a7f3d0' },
    { id: 'night', name: 'Night Island', price: 350, sky: '#1e1b4b', grass: '#2dd4bf' },
  ],
  prayers: [
    { id: 'p1', name: 'Fajr', nameAr: 'الفجر', adjust: 0 },
    { id: 'p2', name: 'Dhuhr', nameAr: 'الظهر', adjust: 0 },
    { id: 'p3', name: 'Asr', nameAr: 'العصر', adjust: 0 },
    { id: 'p4', name: 'Maghrib', nameAr: 'المغرب', adjust: 0 },
    { id: 'p5', name: 'Isha', nameAr: 'العشاء', adjust: 0 },
  ],
});

const readStore = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: data lasts until the page closes */
  }
};

// ===================== STYLE =====================
const CSS = `
.oc{--bg:#eef2f7;--card:#ffffff;--line:#dbe3ec;--text:#0f1b2a;--muted:#617083;--field:#f7f9fc;
  min-height:100vh;color:var(--text);font-family:Inter,Tahoma,system-ui,sans-serif;font-size:14px;background:var(--bg)}
.oc.dark{--bg:#090c11;--card:#111923;--line:#1f2b38;--text:#e8eef6;--muted:#8b99aa;--field:#0c121a}
.oc *{box-sizing:border-box}
.oc h1,.oc h2,.oc h3,.oc p{margin:0}
.oc .card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:20px;box-shadow:0 8px 24px rgba(0,0,0,.14);animation:rise .45s ease both}
.oc .btn{border:0;border-radius:12px;padding:9px 15px;font:inherit;font-weight:700;cursor:pointer;color:#fff;background:linear-gradient(135deg,#1769aa,#1f8fc9);display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:.18s}
.oc .btn:hover{transform:translateY(-1px);filter:brightness(1.1)}
.oc .btn:disabled{opacity:.45;cursor:not-allowed;transform:none}
.oc .ghost{background:transparent;color:var(--text);border:1px solid var(--line)}
.oc .danger{background:#e11d48}
.oc .field{width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--field);color:var(--text);font:inherit}
.oc .stack{display:flex;flex-direction:column;gap:12px}
.oc .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.oc .between{justify-content:space-between}
.oc .grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));align-items:start}
.oc .muted{color:var(--muted);font-size:12px}
.oc .item{padding:12px;border:1px solid var(--line);border-radius:14px}
.oc .tag{padding:2px 9px;border-radius:99px;font-size:11px;font-weight:700;border:1px solid currentColor}
.oc .nav{display:flex;gap:6px;overflow-x:auto;padding:10px 0}
.oc h3>svg{box-sizing:border-box;width:32px;height:32px;padding:7px;margin-inline-end:6px;border-radius:10px;vertical-align:middle;color:#4aa8e8;background:rgba(74,168,232,.15)}
.oc svg.lucide{stroke-width:1.75}
.oc .wrap{max-width:820px}
.oc{font-size:16px;letter-spacing:-.01em}
.oc.dark{--bg:#07090d;--card:#101821;--line:#1d2834}
.oc .stack{gap:12px}
.oc .card{border-radius:20px}
.oc .muted{font-size:14px}
.oc .title{font-size:34px;font-weight:800;letter-spacing:-.04em}
.oc .back{width:52px;height:52px;font-size:26px;flex:none;border-radius:15px}
.oc .line{display:flex;align-items:center;gap:16px;padding:18px 20px}
.oc .grow{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.oc .grow strong{font-size:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oc .pill{flex:none;font:700 12px ui-monospace,monospace;letter-spacing:.08em;padding:6px 11px;border-radius:99px;background:color-mix(in srgb,currentColor 16%,transparent)}
.oc .chip{flex:none;padding:12px 22px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--text);font:700 15px Inter,Tahoma,system-ui,sans-serif;cursor:pointer}
.oc .chip.on{background:#409cdc;border-color:#409cdc;color:#fff}
.oc .section{display:flex;align-items:center;gap:16px;margin-top:14px;color:var(--muted);font:700 12px ui-monospace,monospace;letter-spacing:.22em;text-transform:uppercase}
.oc .section i{flex:1;height:22px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='22'%3E%3Cpath d='M0 13H26l4-9 6 14 4-5H200' fill='none' stroke='%238b99aa' stroke-opacity='.35' stroke-width='1.5'/%3E%3C/svg%3E") repeat-x}
.oc .card.mini{padding:10px 14px;gap:6px}
.oc .mini .stack{gap:4px}
.oc .mini .btn{padding:5px 10px;font-size:13px}
.oc .mini>p.muted{display:none}
.oc .mini h3{font-size:15px}
.oc .big{font-size:28px;font-weight:800}
.oc .clock{font:800 64px ui-monospace,monospace;background:linear-gradient(90deg,#4aa8e8,#2dd4bf);-webkit-background-clip:text;color:transparent;direction:ltr}
.oc .wrap{max-width:1040px;margin:0 auto;padding:16px}
.oc .fall{animation:fall 5s linear infinite}
@keyframes fall{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translate(-14px,62px) rotate(200deg);opacity:0}}
.oc .top{border-bottom:1px solid var(--line);padding:6px 0 12px}
.oc .kicker{font:700 12px ui-monospace,monospace;letter-spacing:.24em}
.oc .led{font:700 17px ui-monospace,monospace;color:#f5c451;background:#05070a;border:1px solid #26303c;border-radius:10px;padding:7px 13px;text-shadow:0 0 9px rgba(245,196,81,.7)}
.oc .dot{width:10px;height:10px;border-radius:50%;background:#4aa8e8;animation:pulse 1.8s infinite}
.oc .tile{text-align:start;color:var(--text);font:inherit;cursor:pointer;position:relative;overflow:hidden;transition:transform .2s,border-color .2s;width:100%}
.oc .tile:hover{transform:translateY(-4px);border-color:#4aa8e8}
.oc .tile:active{transform:scale(.98)}
.oc .hero{background:linear-gradient(115deg,#0c2f4e,#0f5688 65%,#1c79ad);color:#fff;border-color:#1f6a9c;padding:24px 26px 46px}
.oc .teal{border-color:#1d5c58;background:linear-gradient(120deg,rgba(31,191,165,.13),transparent),var(--card)}
.oc .cyan{border-color:#1c5a72;background:linear-gradient(120deg,rgba(45,197,235,.13),transparent),var(--card)}
.oc .ecg{position:absolute;left:0;bottom:8px;width:100%;height:30px;direction:ltr}
.oc .sweep{stroke-dasharray:14 100;animation:sweep 4s linear infinite}
@keyframes sweep{from{stroke-dashoffset:14}to{stroke-dashoffset:-100}}
.oc .go{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.25);flex:none}
.oc .bar{height:8px;border-radius:9px;background:var(--line);overflow:hidden}
.oc .bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#1fbfa5,#59aef0);transition:width 1s;animation:fill 1.2s ease}
.oc .ring{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;flex:none}
.oc .ring b{width:50px;height:50px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-size:18px}
.oc .hero{box-shadow:0 14px 34px rgba(8,60,100,.35)}
.oc .hero h2{font-size:26px;font-weight:800;letter-spacing:-.02em}
.oc .tile h3{font-size:22px;letter-spacing:-.02em}
.oc .ico{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,currentColor 16%,transparent)}
.oc .tiles .ico{width:42px;height:42px;border-radius:13px}
.oc{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.oc .tiles{display:grid;gap:12px;grid-template-columns:repeat(4,minmax(0,1fr))}
@media (max-width:640px){.oc .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
.oc .breathe{transform-origin:60px 111px;animation:breathe 3s ease-in-out infinite alternate}
.oc .blink{animation:blink 4.5s infinite}
@keyframes breathe{to{transform:scale(1.025,.975)}}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
.oc input[type=file].field{padding:8px}
.oc .sway{transform-origin:60px 110px;animation:sway 4.5s ease-in-out infinite alternate}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(74,168,232,.6)}100%{box-shadow:0 0 0 10px rgba(74,168,232,0)}}
@keyframes fill{from{width:0}}
@keyframes sway{from{transform:rotate(-1.8deg)}to{transform:rotate(1.8deg)}}
@media (prefers-reduced-motion:reduce){.oc *{animation:none!important;transition:none!important}}
`;

// ===================== BLOSSOM TREE =====================
const PETAL = 'M0 0C-5 -3-6 -9-2.5 -11L0 -9L2.5 -11C6 -9 5 -3 0 0Z';
const BLOOMS = [
  [60, 20, 1.1], [42, 28, 0.95], [78, 27, 1], [27, 44, 0.9], [93, 44, 0.95], [55, 40, 1.2], [73, 45, 0.9],
  [39, 50, 1.05], [63, 59, 0.85], [84, 60, 0.8], [33, 62, 0.75], [50, 28, 0.7], [69, 31, 0.7], [49, 61, 0.7],
];

function Flower({ x, y, s, fill, center, turn }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${turn})`}>
      {[0, 72, 144, 216, 288].map((r) => (
        <path key={r} d={PETAL} transform={`rotate(${r})`} fill={fill} stroke={center} strokeWidth="0.35" />
      ))}
      <circle r="2.4" fill="#fde68a" />
      <circle r="1" fill={center} />
    </g>
  );
}

function Tree({ kind, progress = 100, withered = false, size = 120, petals = false }) {
  const id = useId().replace(/:/g, '');
  const stem = withered ? '#78716c' : '#7c4a2d';
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: 'visible' }}>
      <ellipse cx="60" cy="110" rx="30" ry="6" fill="rgba(0,0,0,.22)" />
      {withered ? (
        <path d="M60 109L58 62L38 42M59 76L84 54M58 62L64 30" stroke={stem} strokeWidth="5" fill="none" strokeLinecap="round" />
      ) : progress < 25 ? (
        <g>
          <path d="M60 109V88" stroke="#4d7c0f" strokeWidth="4" strokeLinecap="round" />
          <Flower x={60} y={84} s={0.9} fill={kind.petal} center={kind.deep} turn={0} />
        </g>
      ) : kind.shape ? (
        <g transform={progress < 70 ? 'translate(60 110) scale(.65) translate(-60 -110)' : undefined}>
          <g className="sway"><LocalTree kind={kind} stem={stem} /></g>
        </g>
      ) : (
        <g transform={progress < 70 ? 'translate(60 110) scale(.65) translate(-60 -110)' : undefined}>
          <g className="sway">
          <defs>
            <radialGradient id={id}>
              <stop offset="0%" stopColor={kind.petal} stopOpacity=".95" />
              <stop offset="100%" stopColor={kind.deep} stopOpacity=".75" />
            </radialGradient>
          </defs>
          <path d="M54 110Q62 88 57 68Q50 55 38 48M58 72Q70 62 84 50M57 68Q62 50 60 30" stroke={stem} strokeWidth="6" fill="none" strokeLinecap="round" />
          {[[60, 33, 27], [36, 50, 21], [85, 50, 21], [60, 54, 22]].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={`url(#${id})`} opacity=".8" />
          ))}
          {BLOOMS.map(([x, y, s], i) => (
            <Flower key={i} x={x} y={y} s={s} fill={i % 3 === 0 ? '#fff' : kind.petal} center={kind.deep} turn={i * 29} />
          ))}
          {petals && [[30, 66, 0], [72, 68, 1.6], [92, 62, 3]].map(([x, y, d]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path className="fall" style={{ animationDelay: `${d}s` }} d={PETAL} fill={kind.petal} />
            </g>
          ))}
          </g>
        </g>
      )}
    </svg>
  );
}

// ===================== SAUDI CITIES & PRAYER TIMES (Umm al-Qura method) =====================
const CITIES = [
  ['riyadh', 'Riyadh', 'الرياض', 24.7136, 46.6753],
  ['makkah', 'Makkah', 'مكة المكرمة', 21.3891, 39.8579],
  ['jeddah', 'Jeddah', 'جدة', 21.4858, 39.1925],
  ['taif', 'Taif', 'الطائف', 21.2703, 40.4158],
  ['madinah', 'Madinah', 'المدينة المنورة', 24.5247, 39.5692],
  ['alula', 'AlUla', 'العلا', 26.6085, 37.9232],
  ['yanbu', 'Yanbu', 'ينبع', 24.0891, 38.0637],
  ['buraydah', 'Buraydah', 'بريدة', 26.326, 43.975],
  ['dammam', 'Dammam', 'الدمام', 26.4207, 50.0888],
  ['ahsa', 'Al-Ahsa', 'الأحساء', 25.3833, 49.5833],
  ['abha', 'Abha', 'أبها', 18.2164, 42.5053],
  ['jazan', 'Jazan', 'جازان', 16.8892, 42.5511],
  ['najran', 'Najran', 'نجران', 17.4924, 44.1277],
  ['baha', 'Al-Baha', 'الباحة', 20.0129, 41.4677],
  ['tabuk', 'Tabuk', 'تبوك', 28.3838, 36.555],
  ['hail', "Ha'il", 'حائل', 27.5114, 41.7208],
  ['sakaka', 'Sakaka (Al-Jouf)', 'سكاكا (الجوف)', 29.9697, 40.2064],
  ['arar', 'Arar', 'عرعر', 30.9753, 41.0381],
].map(([id, name, nameAr, lat, lng]) => ({ id, name, nameAr, lat, lng }));

function prayerTimes(date, lat, lng) {
  const rad = Math.PI / 180;
  const fix = (v, m) => ((v % m) + m) % m;
  const d = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12) / 864e5 - 10957.5 - 3 / 24;
  const g = fix(357.529 + 0.98560028 * d, 360) * rad;
  const q = fix(280.459 + 0.98564736 * d, 360);
  const sun = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * d) * rad;
  const ra = fix(Math.atan2(Math.cos(e) * Math.sin(sun), Math.cos(sun)) / rad / 15, 24);
  const decl = Math.asin(Math.sin(e) * Math.sin(sun));
  let eqt = q / 15 - ra;
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  const noon = 12 + 3 - lng / 15 - eqt; // Saudi Arabia is UTC+3 all year
  const span = (altitude) =>
    Math.acos((Math.sin(altitude) - Math.sin(lat * rad) * Math.sin(decl)) / (Math.cos(lat * rad) * Math.cos(decl))) / rad / 15;
  const maghrib = noon + span(-0.833 * rad);
  let ramadan = false;
  try {
    ramadan = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', { month: 'numeric', timeZone: 'UTC' }).format(date) === '9';
  } catch {
    /* older browser: keep the normal Isha interval */
  }
  return {
    p1: noon - span(-18.5 * rad),
    p2: noon,
    p3: noon + span(Math.atan(1 / (1 + Math.tan(Math.abs(lat * rad - decl))))),
    p4: maghrib,
    p5: maghrib + (ramadan ? 2 : 1.5),
  };
}
const clockText = (hours) => {
  const m = ((Math.round(hours * 60) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

// ===================== FILES FROM THE DEVICE =====================
const MAX_FILE_MB = 30;
const FILE_TYPES = '.pdf,.docx,.pptx,.xlsx,.png,.jpg,.jpeg,.webp,.txt,.mp3,.m4a,.mp4,.zip';
const fileStore = (mode, run) =>
  new Promise((resolve, reject) => {
    const open = indexedDB.open('oncall-files', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('files', mode);
      const req = run(tx.objectStore('files'));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    };
  });

async function saveToDevice(filename, blob) {
  if (window.claude?.use) {
    const downloads = await window.claude.use('downloads');
    if (downloads) return downloads.save({ filename, data: blob });
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

// ===================== PETS =====================
const PETS = [
  { id: 'camel', name: 'Camel', nameAr: 'جمل' },
  { id: 'falcon', name: 'Falcon', nameAr: 'صقر' },
  { id: 'oryx', name: 'Arabian Oryx', nameAr: 'المها العربي' },
  { id: 'gazelle', name: 'Gazelle', nameAr: 'غزال' },
  { id: 'saluki', name: 'Saluki Dog', nameAr: 'كلب سلوقي' },
  { id: 'cat', name: 'Cat', nameAr: 'قطة' },
];
const STAGES = [
  { hours: 0, en: 'Baby', ar: 'صغير' },
  { hours: 5, en: 'Young', ar: 'يافع' },
  { hours: 20, en: 'Grown', ar: 'بالغ' },
  { hours: 60, en: 'Legend', ar: 'أسطوري' },
];
const stageOf = (mins) => STAGES.reduce((found, s, i) => (mins / 60 >= s.hours ? i : found), 0);
const FOOD_HOURS = 48;
const WATER_HOURS = 24;
const meter = (since, hours) => (since ? Math.max(0, Math.min(100, 100 - ((Date.now() - since) / (hours * 36e5)) * 100)) : 50);

function PetArt({ kind, stage = 0, sad = false, size = 150 }) {
  const eye = (x, y) =>
    sad ? <path key={x} d={`M${x - 4} ${y}q4 -4 8 0`} stroke="#1f2937" strokeWidth="2" fill="none" strokeLinecap="round" />
      : <g key={x} className="blink" style={{ transformOrigin: `${x}px ${y}px` }}><circle cx={x} cy={y} r="3.6" fill="#1f2937" /><circle cx={x + 1.2} cy={y - 1.2} r="1.2" fill="#fff" /></g>;
  const smile = (x, y) => <path d={sad ? `M${x - 5} ${y + 3}q5 -5 10 0` : `M${x - 5} ${y}q2.500 4 5 0q2.500 4 5 0`} stroke="#4a2c17" strokeWidth="1.6" fill="none" strokeLinecap="round" />;
  const legs = (color) => [40, 51, 66, 77].map((x) => <rect key={x} x={x} y="84" width="7" height="24" rx="3.5" fill={color} />);
  const art = {
    camel: (
      <g>
        {legs('#b98550')}
        <path d="M32 82Q34 62 46 62Q54 38 66 62Q84 60 88 80Q84 96 60 94Q36 96 32 82Z" fill="#d6a467" />
        <path d="M80 78Q96 66 90 42" stroke="#d6a467" strokeWidth="13" fill="none" strokeLinecap="round" />
        <ellipse cx="91" cy="38" rx="17" ry="13" fill="#d6a467" />
        <ellipse cx="100" cy="43" rx="11" ry="8" fill="#eac791" />
        <path d="M79 29l-3 -9 10 5ZM97 26l5 -8 3 11Z" fill="#b98550" />
        {eye(86, 35)}{eye(98, 34)}{smile(100, 43)}
      </g>
    ),
    falcon: (
      <g>
        <path d="M52 92L44 112L60 104L76 112L68 92Z" fill="#5b4636" />
        <ellipse cx="60" cy="70" rx="24" ry="32" fill="#7c5f48" />
        <ellipse cx="60" cy="76" rx="15" ry="23" fill="#f1e3cc" />
        {[68, 77, 86].map((y) => <path key={y} d={`M52 ${y}l4 3 4 -3 4 3 4 -3`} stroke="#8b6b52" strokeWidth="1.5" fill="none" />)}
        <path d="M37 58Q22 82 36 98Q44 84 43 64ZM83 58Q98 82 84 98Q76 84 77 64Z" fill="#5b4636" />
        <circle cx="60" cy="40" r="21" fill="#7c5f48" />
        <path d="M47 42Q60 30 73 42Q70 56 60 58Q50 56 47 42Z" fill="#f1e3cc" />
        {eye(51, 38)}{eye(69, 38)}
        <path d="M54 43Q60 40 66 43Q66 52 60 56Q62 50 54 43Z" fill="#f59e0b" />
        <path d="M50 106v5M70 106v5" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
      </g>
    ),
    oryx: (
      <g>
        {legs('#8a6a52')}
        <ellipse cx="60" cy="80" rx="28" ry="18" fill="#f5f1ea" />
        <path d="M50 34Q40 14 30 4M70 34Q80 14 90 4" stroke="#57463a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M42 40L24 34L40 52ZM78 40L96 34L80 52Z" fill="#f5f1ea" stroke="#cbbfae" />
        <ellipse cx="60" cy="50" rx="21" ry="24" fill="#faf7f2" />
        <path d="M45 44L56 68L51 70ZM75 44L64 68L69 70Z" fill="#57463a" />
        <ellipse cx="60" cy="66" rx="11" ry="8" fill="#e7ded2" />
        {eye(50, 49)}{eye(70, 49)}{smile(60, 66)}
      </g>
    ),
    gazelle: (
      <g>
        {legs('#b7773f')}
        <ellipse cx="60" cy="81" rx="26" ry="17" fill="#cf8f52" />
        <ellipse cx="60" cy="88" rx="17" ry="8" fill="#fdf3e3" />
        <path d="M51 32q-10 -10 -4 -22M69 32q10 -10 4 -22" stroke="#4a3525" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <ellipse cx="36" cy="42" rx="13" ry="6" transform="rotate(28 36 42)" fill="#cf8f52" />
        <ellipse cx="84" cy="42" rx="13" ry="6" transform="rotate(-28 84 42)" fill="#cf8f52" />
        <ellipse cx="60" cy="51" rx="20" ry="23" fill="#dca066" />
        <ellipse cx="60" cy="65" rx="12" ry="9" fill="#fdf3e3" />
        <ellipse cx="60" cy="60" rx="4" ry="3" fill="#4a2c17" />
        {eye(51, 48)}{eye(69, 48)}{smile(60, 66)}
      </g>
    ),
    saluki: (
      <g>
        <path d="M82 86q22 -2 18 -26" stroke="#e8c999" strokeWidth="7" fill="none" strokeLinecap="round" />
        {legs('#d9b47f')}
        <ellipse cx="60" cy="81" rx="26" ry="17" fill="#e8c999" />
        <ellipse cx="60" cy="50" rx="21" ry="23" fill="#efd5aa" />
        <path d="M42 36Q24 42 27 74Q38 80 44 58ZM78 36Q96 42 93 74Q82 80 76 58Z" fill="#a9713f" />
        <ellipse cx="60" cy="64" rx="12" ry="10" fill="#fdf3e3" />
        <ellipse cx="60" cy="59" rx="5" ry="3.500" fill="#2b1a10" />
        {eye(51, 46)}{eye(69, 46)}{smile(60, 67)}
      </g>
    ),
    cat: (
      <g>
        <path d="M83 98q22 0 16 -30" stroke="#e5a15a" strokeWidth="8" fill="none" strokeLinecap="round" />
        <ellipse cx="60" cy="86" rx="25" ry="22" fill="#f0b06a" />
        <ellipse cx="60" cy="92" rx="13" ry="14" fill="#fff4e4" />
        <path d="M36 44L36 14L55 30ZM84 44L84 14L65 30Z" fill="#f0b06a" />
        <path d="M41 35V22L50 30ZM79 35V22L70 30Z" fill="#f9a8b4" />
        <ellipse cx="60" cy="50" rx="27" ry="23" fill="#f5bd7c" />
        <path d="M55 29v8M60 28v10M65 29v8" stroke="#c97f3c" strokeWidth="2.500" strokeLinecap="round" />
        {eye(49, 48)}{eye(71, 48)}
        <path d="M57 56h6l-3 4Z" fill="#e0607a" />
        {smile(60, 62)}
        <path d="M42 57l-19 -3M42 62l-18 3M78 57l19 -3M78 62l18 3" stroke="#a8734a" strokeWidth="1.2" />
        <ellipse cx="50" cy="106" rx="8" ry="5" fill="#fff4e4" /><ellipse cx="70" cy="106" rx="8" ry="5" fill="#fff4e4" />
      </g>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: 'visible' }} role="img" aria-label={kind}>
      {stage === 3 && <circle cx="60" cy="62" r="56" fill="rgba(250,204,21,.16)" />}
      <ellipse cx="60" cy="111" rx="34" ry="5" fill="rgba(0,0,0,.22)" />
      <g transform={`translate(60 111) scale(${[0.72, 0.86, 1, 1][stage]}) translate(-60 -111)`}>
        <g className="breathe">{art[kind] || art.cat}</g>
      </g>
      {stage === 2 && <text x="96" y="30" fontSize="18" fill="#facc15">★</text>}
      {stage === 3 && <path d="M8 26l4 -14 6 8 6 -10 6 10 6 -8 4 14Z" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />}
      {sad && <path d="M20 60q6 9 0 12q-6 -3 0 -12Z" fill="#60a5fa" />}
    </svg>
  );
}

// ===================== LOCAL TREE SHAPES =====================
function LocalTree({ kind, stem }) {
  const { shape, petal, deep } = kind;
  if (shape === 'palm')
    return (
      <g>
        <path d="M57 110Q64 76 59 40" stroke={stem} strokeWidth="9" fill="none" strokeLinecap="round" />
        {[98, 85, 72, 59].map((y) => <path key={y} d={`M55 ${y}l11 -5`} stroke="#4a2c17" strokeWidth="2" />)}
        {['M59 40Q30 18 8 46', 'M59 40Q34 8 16 16', 'M59 40Q58 4 42 2', 'M59 40Q70 4 86 6', 'M59 40Q90 8 106 20', 'M59 40Q94 22 112 50'].map((d, i) => (
          <path key={d} d={d} stroke={i % 2 ? '#22c55e' : '#15803d'} strokeWidth="7" fill="none" strokeLinecap="round" />
        ))}
        {[[50, 45], [56, 50], [64, 49], [69, 44], [52, 54], [63, 56]].map(([x, y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3.5" ry="5" fill={deep} />)}
      </g>
    );
  if (shape === 'acacia')
    return (
      <g>
        <path d="M60 110L58 72L32 44M58 72L86 40M58 72L60 44" stroke={stem} strokeWidth="5.500" fill="none" strokeLinecap="round" />
        {[[30, 40, 27, 10], [88, 36, 27, 10], [60, 30, 34, 11], [60, 44, 24, 7]].map(([x, y, rx, ry]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill={deep} />
        ))}
        {[[20, 36], [36, 40], [48, 26], [62, 30], [74, 25], [86, 34], [100, 38], [58, 44]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={petal} />)}
      </g>
    );
  return (
    <g>
      <path d="M60 110V88" stroke={stem} strokeWidth="7" strokeLinecap="round" />
      {[['M60 4L42 36H78Z'], ['M60 22L34 62H86Z'], ['M60 44L26 94H94Z']].map(([d], i) => (
        <path key={d} d={d} fill={i === 1 ? petal : deep} stroke={deep} strokeWidth="6" strokeLinejoin="round" />
      ))}
      {[[50, 54], [70, 58], [44, 80], [62, 74], [76, 84], [60, 34]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#93c5fd" />)}
    </g>
  );
}

// ===================== SAUDI LANDSCAPES =====================
function Scenery({ scene }) {
  const palm = (x, y, s) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0Q4 -20 1 -40" stroke="#6b4423" strokeWidth="4" fill="none" />
      {['M1 -40q-14 -10 -24 4', 'M1 -40q-8 -18 -20 -15', 'M1 -40q2 -20 -6 -22', 'M1 -40q12 -18 22 -12', 'M1 -40q16 -6 22 8'].map((d) => <path key={d} d={d} stroke="#166534" strokeWidth="4" fill="none" strokeLinecap="round" />)}
    </g>
  );
  const scenes = {
    alula: (
      <g>
        <path d="M0 200V110Q20 60 46 72Q60 40 82 66L100 130L130 128Q128 50 162 48Q190 52 184 92Q214 100 208 132L250 130L268 70Q290 56 300 82L322 64L348 78L360 132L400 120V200Z" fill="#b5592f" />
        <path d="M150 128Q146 96 160 80Q158 104 172 128Z" fill="#e0f2fe" opacity=".55" />
        <path d="M0 200V150Q100 130 200 152T400 146V200Z" fill="#d98c4f" />
      </g>
    ),
    taif: (
      <g>
        <path d="M0 160L70 62L120 130L190 46L270 140L330 78L400 150V200H0Z" fill="#6d7f95" />
        <path d="M0 200V150Q90 110 180 148T400 138V200Z" fill="#4d7c5a" />
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={10 + i * 17} cy={164 + (i % 3) * 11} r="4" fill={i % 2 ? '#fb7185' : '#f472b6'} />)}
      </g>
    ),
    abha: (
      <g>
        <path d="M0 150Q60 40 130 130Q200 20 280 120Q340 60 400 130V200H0Z" fill="#2f6b4f" />
        {[[30, 70], [150, 52], [300, 80]].map(([x, y]) => <g key={x} fill="#fff" opacity=".75"><ellipse cx={x} cy={y} rx="40" ry="10" /><ellipse cx={x + 12} cy={y - 7} rx="22" ry="11" /></g>)}
        <path d="M0 200V160Q100 130 200 162T400 154V200Z" fill="#1f5138" />
      </g>
    ),
    dunes: (
      <g>
        <circle cx="330" cy="46" r="22" fill="#fde68a" />
        <path d="M0 150Q80 70 180 140Q260 80 400 130V200H0Z" fill="#e8a552" />
        <path d="M0 200V166Q120 110 230 170Q320 140 400 158V200Z" fill="#c9803a" />
      </g>
    ),
    sea: (
      <g>
        <circle cx="70" cy="50" r="20" fill="#fef3c7" />
        <path d="M0 120H400V200H0Z" fill="#0e7490" />
        {[134, 152, 172, 190].map((y) => <path key={y} d={`M0 ${y}q25 -8 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0`} stroke="#a5f3fc" strokeWidth="2" fill="none" opacity=".6" />)}
        <path d="M290 122v-46l30 40ZM270 122h64l-10 10h-44Z" fill="#fff" />
      </g>
    ),
    oasis: (
      <g>
        <path d="M0 140Q100 100 200 136T400 126V200H0Z" fill="#d9a95b" />
        {[[24, 150], [52, 138], [86, 156], [320, 146], [352, 132], [384, 152]].map(([x, y]) => palm(x, y, 1.1))}
      </g>
    ),
    diriyah: (
      <g>
        <path d="M10 160V80h14v-10l8 10 8 -10 8 10h14v30h40V60l10 -12 10 12 10 -12 10 12v100h120V96h20V72l8 10 8 -10 8 10 8 -10v32h30v64Z" fill="#b9773f" />
        {[36, 116, 134, 300].map((x) => <path key={x} d={`M${x} 118l6 -10 6 10Z`} fill="#4a2c17" />)}
        <path d="M0 200V156H400V200Z" fill="#8f5a2e" />
        {[[190, 160], [230, 158]].map(([x, y]) => palm(x, y, 1))}
      </g>
    ),
  };
  if (!scenes[scene]) return null;
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
      {scenes[scene]}
    </svg>
  );
}

// Loads saved data and adds anything newer versions of the app introduced.
function loadDb() {
  const fresh = seed();
  const saved = readStore(STORE_KEY, null);
  if (!saved) return fresh;
  const merged = { ...fresh, ...saved, version: fresh.version };
  if (saved.version !== fresh.version) {
    for (const key of ['trees', 'lands']) {
      const old = saved[key] || [];
      merged[key] = [
        ...fresh[key].map((item) => ({ ...item, ...old.find((o) => o.id === item.id), ...(item.shape && { shape: item.shape, name: item.name, nameAr: item.nameAr }), ...(item.scene && { scene: item.scene }) })),
        ...old.filter((o) => !fresh[key].some((item) => item.id === o.id)),
      ];
    }
    merged.prayers = fresh.prayers;
  }
  return merged;
}

// ===================== REUSABLE LIST EDITOR (manager) =====================
function ListEditor({ title, items, fields, onChange, blank }) {
  const set = (id, key, value) => onChange(items.map((x) => (x.id === id ? { ...x, [key]: value } : x)));
  return (
    <div className="card stack">
      <div className="row between">
        <h3>{title} ({items.length})</h3>
        {blank && <button className="btn" onClick={() => onChange([...items, { id: uid(), ...blank }])}><Plus size={14} /> Add</button>}
      </div>
      {items.map((item) => (
        <div key={item.id} className="item row">
          {fields.map(([key, label, type]) => (
            <label key={key} className="muted" style={{ flex: type === 'color' ? '0 0 60px' : '1 1 130px' }}>
              {label}
              <input
                className="field"
                type={type || 'text'}
                style={type === 'color' ? { padding: 2, height: 40 } : undefined}
                value={item[key] ?? ''}
                onChange={(e) => set(item.id, key, type === 'number' ? Number(e.target.value) : e.target.value)}
              />
            </label>
          ))}
          <button className="btn danger" aria-label="Delete" onClick={() => sure(`item-${item.id}`) && onChange(items.filter((x) => x.id !== item.id))}>
            <Trash2 size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

// ===================== LOGIN GATE =====================
const BEAT = 'M0 20' + Array.from({ length: 11 }, (_, i) => `H${i * 100 + 40}l8 -4 8 4h8l7 -17 9 25 6 -8H${i * 100 + 100}`).join('');

function Login({ db, patch, onLogin, L }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', year: 'Year 1', cityId: 'riyadh' });
  const [error, setError] = useState('');
  const change = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const email = form.email.trim().toLowerCase();
    if (!supabase) return setError(L('Supabase is not configured yet. Please contact the site manager.', 'قاعدة البيانات غير مربوطة بعد. تواصل مع إدارة الموقع.'));
    if (form.password.length < 6) return setError(L('Password needs at least 6 characters.', 'كلمة المرور 6 أحرف على الأقل.'));
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password: form.password });
        if (error) throw error;
        return;
      }
      if (!form.name.trim()) return setError(L('Enter your name.', 'اكتب اسمك.'));
      const { data, error } = await supabase.auth.signUp({
        email,
        password: form.password,
        options: { data: { display_name: form.name.trim() } },
      });
      if (error) throw error;
      if (data.user && data.session) {
        const { error: profileError } = await supabase.from('profiles').update({
          display_name: form.name.trim(), study_year: form.year, city_id: form.cityId,
        }).eq('id', data.user.id);
        if (profileError) throw profileError;
      } else {
        setError(L('Check your email to confirm your account, then sign in.', 'تحقق من بريدك الإلكتروني لتأكيد الحساب، ثم سجّل الدخول.'));
      }
    } catch (err) {
      const message = err?.message || 'Authentication failed';
      setError(message);
    }
  };

  return (
    <div className="stack" style={{ maxWidth: 780, margin: '0 auto', paddingTop: 12, gap: 14 }}>
      <div className="row between top">
        <div>
          <p className="kicker">{db.settings.appName}</p>
          <p className="muted" dir="ltr">{new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Riyadh' })}</p>
        </div>
        <div className="led" dir="ltr">{new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' })}</div>
      </div>
      <div className="card tile hero" style={{ cursor: 'default', transform: 'none' }}>
        <div className="row between" style={{ flexWrap: 'nowrap' }}>
          <div>
            <h1 style={{ fontSize: 32, letterSpacing: '-.03em' }}>{db.settings.appName}</h1>
            <p style={{ opacity: 0.85, marginTop: 6 }}>{db.settings.tagline}</p>
          </div>
          {db.trees[0] && <Tree kind={db.trees[0]} size={96} petals />}
        </div>
        <svg className="ecg" viewBox="0 0 1100 30" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
          <path d={BEAT} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="1.5" />
          <path className="sweep" d={BEAT} pathLength="100" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <form className="card stack" onSubmit={submit}>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <span className="ico" style={{ color: '#4aa8e8' }}><Lock size={24} /></span>
          <h3 style={{ fontSize: 20 }}>{mode === 'login' ? L('Sign in', 'تسجيل الدخول') : L('Create account', 'حساب جديد')}</h3>
        </div>
        <div className="row">
          {[['login', L('Sign in', 'تسجيل الدخول')], ['register', L('Create account', 'حساب جديد')]].map(([m, label]) => (
            <button type="button" key={m} style={{ flex: 1 }} className={`btn ${mode === m ? '' : 'ghost'}`} onClick={() => { setMode(m); setError(''); }}>{label}</button>
          ))}
        </div>
        {mode === 'register' && <input className="field" placeholder={L('Full name', 'الاسم الكامل')} value={form.name} onChange={change('name')} />}
        <input className="field" type="email" required placeholder={L('Email', 'البريد الإلكتروني')} value={form.email} onChange={change('email')} />
        <input className="field" type="password" required placeholder={L('Password', 'كلمة المرور')} value={form.password} onChange={change('password')} />
        {mode === 'register' && (
          <>
            <select className="field" aria-label="Year" value={form.year} onChange={change('year')}>
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
            <select className="field" aria-label="City" value={form.cityId} onChange={change('cityId')}>
              {db.cities.map((c) => <option key={c.id} value={c.id}>{c.nameAr} • {c.name}</option>)}
            </select>
          </>
        )}
        {error && <p style={{ color: '#f43f5e' }}>{error}</p>}
        <button className="btn" type="submit"><Lock size={15} /> {mode === 'login' ? L('Enter', 'دخول') : L('Create account', 'إنشاء الحساب')}</button>
      </form>
    </div>
  );
}

// ===================== APP =====================
export default function App() {
  const [db, setDb] = useState(loadDb);
  const [sessionId, setSessionId] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [lang, setLang] = useState('MIX');
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState('home');

  useEffect(() => writeStore(STORE_KEY, db), [db]);

  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return; }
    let alive = true;
    const loadProfile = async (authUser) => {
      if (!authUser) { if (alive) { setSessionId(null); setAuthLoading(false); } return; }
      const { data, error } = await supabase.from('profiles').select('*').eq('id', authUser.id).single();
      if (!alive) return;
      if (error || !data) {
        console.error('Unable to load OnCall profile:', error);
        setSessionId(null); setAuthLoading(false); return;
      }
      const profileUser = {
        id: data.id, name: data.display_name || authUser.email?.split('@')[0] || 'Student', email: authUser.email,
        year: data.study_year || 'Year 1', cityId: data.city_id || 'riyadh', petId: data.pet_id || 'cat',
        petName: data.pet_name || '', food: data.food ?? 2, water: data.water ?? 3, roleIds: data.role_ids || [],
        points: data.points ?? 0, minutes: data.study_minutes ?? 0, trees: data.trees || [],
        answered: data.answered || [], treeId: data.tree_id || 'sakura', landId: data.land_id || 'meadow',
        ownedTrees: data.owned_trees || [], ownedLands: data.owned_lands || [], banned: false,
      };
      setDb((current) => ({ ...current, users: [...current.users.filter((u) => u.id !== authUser.id), profileUser] }));
      setSessionId(authUser.id);
      setAuthLoading(false);
    };
    supabase.auth.getSession().then(({ data }) => loadProfile(data.session?.user || null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      Promise.resolve().then(() => loadProfile(session?.user || null));
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  // Load shared content after authentication and keep chat/announcements live.
  useEffect(() => {
    if (!supabase || !sessionId) return;
    let alive = true;
    const loadShared = async () => {
      const [groupsRes, announcementsRes, messagesRes, directRes, profilesRes, contentRes, filesRes] = await Promise.all([
        supabase.from('study_groups').select('*').order('created_at', { ascending: true }),
        supabase.from('announcements').select('*').order('created_at', { ascending: false }),
        supabase.from('chat_messages').select('*').order('created_at', { ascending: true }).limit(500),
        supabase.from('direct_messages').select('*').order('created_at', { ascending: true }).limit(500),
        supabase.from('profiles').select('id,display_name,study_year,city_id,points,study_minutes,pet_id,pet_name,food,water,tree_id,land_id,answered,trees,owned_trees,owned_lands,role_ids'),
        supabase.from('app_content').select('content').eq('content_key', 'main').maybeSingle(),
        supabase.from('shared_files').select('*').order('created_at', { ascending: false }),
      ]);
      if (!alive) return;
      if (groupsRes.error) console.error('Groups load failed:', groupsRes.error);
      if (announcementsRes.error) console.error('Announcements load failed:', announcementsRes.error);
      if (messagesRes.error) console.error('Messages load failed:', messagesRes.error);
      if (directRes.error) console.error('Direct messages load failed:', directRes.error);
      if (profilesRes.error) console.error('Profiles load failed:', profilesRes.error);
      if (contentRes.error) console.error('Shared content load failed:', contentRes.error);
      if (filesRes.error) console.error('Shared files load failed:', filesRes.error);
      setDb((current) => {
        const users = (profilesRes.data || []).map((x) => {
          const old = current.users.find((u) => u.id === x.id) || {};
          return { ...old, id: x.id, name: x.display_name || old.name || 'Student', email: old.email || '', year: x.study_year || 'Year 1', cityId: x.city_id || 'riyadh', points: x.points || 0, minutes: x.study_minutes || 0, petId: x.pet_id || 'cat', petName: x.pet_name || '', food: x.food ?? 2, water: x.water ?? 3, treeId: x.tree_id || 'sakura', landId: x.land_id || 'meadow', answered: x.answered || [], trees: x.trees || [], ownedTrees: x.owned_trees || [], ownedLands: x.owned_lands || [], roleIds: x.role_ids || old.roleIds || [], banned: false };
        });
        const groups = (groupsRes.data || []).map((g) => ({ id: g.id, name: g.name, year: g.study_year || 'All Years', createdBy: g.created_by }));
        const announcements = (announcementsRes.data || []).map((a) => ({ id: a.id, title: a.title, body: a.body, year: a.study_year || 'All Years', author: a.author_name || 'Manager' }));
        const messages = {};
        for (const m of messagesRes.data || []) {
          const item = { id: m.id, userId: m.user_id, text: m.message, time: new Date(m.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }) };
          (messages[m.group_id] ||= []).push(item);
        }
        for (const m of directRes.data || []) {
          const dmKey = `dm:${[m.sender_id, m.recipient_id].sort().join(':')}`;
          const item = { id: m.id, userId: m.sender_id, text: m.message, time: new Date(m.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }) };
          (messages[dmKey] ||= []).push(item);
        }
        const shared = contentRes.data?.content || {};
        const files = (filesRes.data || []).map((f) => ({ id: f.id, title: f.title, subject: f.subject, category: f.category, year: f.study_year, by: f.by_name, byId: f.by_id, fileName: f.file_name, storagePath: f.storage_path, link: f.external_link }));
        return { ...current, ...shared, users, groups, announcements, messages, files };
      });
    };
    loadShared();
    const channel = supabase.channel(`oncall-shared-${sessionId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, loadShared)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'direct_messages' }, loadShared)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'study_groups' }, loadShared)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, loadShared)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, loadShared)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'app_content' }, loadShared)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shared_files' }, loadShared)
      .subscribe();
    return () => { alive = false; supabase.removeChannel(channel); };
  }, [sessionId]);

  const patch = (key, fn) => setDb((d) => ({ ...d, [key]: typeof fn === 'function' ? fn(d[key]) : fn }));
  const [contentSaveState, setContentSaveState] = useState('');
  const saveSharedContent = async () => {
    if (!supabase || !sessionId || !isManager) return setContentSaveState('تعذر الحفظ: صلاحية المدير أو الاتصال غير متوفر.');
    setContentSaveState('جاري الحفظ...');
    const payload = { curriculum: db.curriculum, quizzes: db.quizzes, roles: db.roles, settings: db.settings };
    const { error } = await supabase.from('app_content').upsert({ content_key: 'main', content: payload, updated_by: sessionId, updated_at: new Date().toISOString() }, { onConflict: 'content_key' });
    if (error) { console.error('Shared content save failed:', error); setContentSaveState(`فشل الحفظ: ${error.message}`); return; }
    setContentSaveState('تم حفظ التعديلات ومشاركتها مع الجميع ✓');
  };
  const L = (en, ar) => (lang === 'EN' ? en : ar);

  const me = db.users.find((u) => u.id === sessionId && !u.banned);
  const isManager = me?.email === MANAGER_EMAIL;
  const can = (perm) => isManager || !!me?.roleIds.some((r) => db.roles.find((x) => x.id === r)?.perms.includes(perm));
  const updateUser = (id, fn) => {
    const currentUser = db.users.find((u) => u.id === id);
    if (!currentUser) return;
    const updated = { ...currentUser, ...fn(currentUser) };
    patch('users', (users) => users.map((u) => (u.id === id ? updated : u)));
    if (supabase && (id === sessionId || isManager)) {
      const updatedAt = new Date().toISOString();
      const profile = {
        display_name: updated.name, study_year: updated.year, city_id: updated.cityId,
        points: Math.max(0, Number(updated.points) || 0), study_minutes: Math.max(0, Number(updated.minutes) || 0),
        pet_id: updated.petId || 'cat', pet_name: updated.petName || '', food: updated.food ?? 2,
        water: updated.water ?? 3, tree_id: updated.treeId || 'sakura', land_id: updated.landId || 'meadow',
        answered: updated.answered || [], trees: updated.trees || [],
        owned_trees: updated.ownedTrees || [], owned_lands: updated.ownedLands || [], updated_at: updatedAt,
      };
      if (isManager) profile.role_ids = updated.roleIds || [];
      supabase.from('profiles').update(profile).eq('id', id).then(({ error }) => {
        if (error) console.error('Profile save failed:', error);
      });
      if (id === sessionId) {
        supabase.from('study_stats').upsert({ user_id: id, points: profile.points, study_minutes: profile.study_minutes, updated_at: updatedAt }).then(({ error }) => {
          if (error) console.error('Study stats save failed:', error);
        });
      }
    }
  };

  // ---------- timer ----------
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState(false); // a session exists (running or paused)
  const [subject, setSubject] = useState('');
  const [autoPause, setAutoPause] = useState(true);
  const [now, setNow] = useState(new Date());
  const endAt = useRef(0);
  const pausedFor = useRef('');

  useEffect(() => {
    const t = setInterval(() => {
      setNow(new Date());
      if (endAt.current) setLeft(Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000)));
    }, 500);
    return () => clearInterval(t);
  }, []);

  // All times are shown in Saudi time, for the student's chosen city.
  const riyadh = new Date(now.getTime() + 3 * 36e5);
  const hhmm = clockText(riyadh.getUTCHours() + riyadh.getUTCMinutes() / 60);
  const viewer = db.users.find((u) => u.id === sessionId);
  const city = db.cities.find((c) => c.id === viewer?.cityId) || db.cities[0] || CITIES[0];
  const calculated = prayerTimes(riyadh, city.lat, city.lng);
  const prayers = db.prayers.map((p) => ({ ...p, time: clockText(calculated[p.id] + (p.adjust || 0) / 60) }));
  const nextPrayer = prayers.find((p) => p.time > hhmm) || prayers[0];

  const minsOf = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const toPrayer = nextPrayer ? (minsOf(nextPrayer.time) - minsOf(hhmm) + 1440) % 1440 : 0;

  const myBlocks = me ? db.curriculum[me.year] || [] : [];
  const mySubjects = myBlocks.flatMap((b) => b.subjects.map((s) => `${b.name} — ${s}`));
  const chosenSubject = mySubjects.includes(subject) ? subject : mySubjects[0] || 'General';
  const sessionInfo = useRef({});

  const pause = () => {
    setLeft(Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000)));
    endAt.current = 0;
    setRunning(false);
  };
  const start = () => {
    if (!active) sessionInfo.current = { userId: me.id, minutes, subject: chosenSubject, treeId: me.treeId };
    endAt.current = Date.now() + left * 1000;
    setActive(true);
    setRunning(true);
  };
  const resetTimer = (mins = minutes) => {
    endAt.current = 0;
    setRunning(false);
    setActive(false);
    setLeft(mins * 60);
  };
  const plant = (status) => {
    const s = sessionInfo.current;
    const done = status === 'grown';
    const tree = { id: uid(), treeId: s.treeId, subject: s.subject, minutes: s.minutes, status, at: Date.now(), x: 15 + Math.random() * 70, y: 15 + Math.random() * 70 };
    updateUser(s.userId, (u) => ({
      trees: [tree, ...u.trees],
      minutes: u.minutes + (done ? s.minutes : 0),
      points: u.points + (done ? s.minutes * 2 : 0),
      food: (u.food || 0) + (done ? Math.max(1, Math.floor(s.minutes / 25)) : 0),
      water: (u.water || 0) + (done ? Math.max(1, Math.floor(s.minutes / 25)) + 1 : 0),
    }));
    resetTimer();
  };

  useEffect(() => {
    if (running && left === 0) plant('grown');
  }, [running, left]);

  useEffect(() => {
    if (!running || !autoPause) return;
    const hit = prayers.find((p) => p.time === hhmm);
    const key = hit && `${now.toDateString()} ${hit.id}`;
    if (key && pausedFor.current !== key) {
      pausedFor.current = key;
      pause();
    }
  }, [hhmm, running, autoPause]);

  // ---------- page state ----------
  const [ann, setAnn] = useState({ title: '', body: '', year: 'All Years' });
  const [chatId, setChatId] = useState('00000000-0000-4000-8000-000000000001');
  const [msg, setMsg] = useState('');
  const [group, setGroup] = useState({ name: '', year: 'All Years' });
  const [file, setFile] = useState({ title: '', link: '', subject: '', category: 'Summary' });
  const [upload, setUpload] = useState(null);
  const [fileNote, setFileNote] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);
  const [pass, setPass] = useState({ old: '', next: '' });
  const [passNote, setPassNote] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [quizNo, setQuizNo] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [caseFilter, setCaseFilter] = useState('All');
  const [quizYearFilter, setQuizYearFilter] = useState('All');
  const [quizSemesterFilter, setQuizSemesterFilter] = useState('All');
  const [quizBlockFilter, setQuizBlockFilter] = useState('All');
  const [picked, setPicked] = useState(null);
  const [scope, setScope] = useState('year');
  const [forestFilter, setForestFilter] = useState('all');
  const [adminTab, setAdminTab] = useState('curriculum');
  const [adminYear, setAdminYear] = useState('Year 1');
  const [adminSemester, setAdminSemester] = useState('Semester 1');
  const [homeSemester, setHomeSemester] = useState('Semester 1');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiDocument, setAiDocument] = useState('');
  const [aiDocumentName, setAiDocumentName] = useState('');

  const signOut = async () => {
    resetTimer();
    if (supabase) await supabase.auth.signOut();
    setSessionId(null);
    setTab('home');
    setChatId('general');
  };

  const shell = (children) => (
    <div className={`oc ${dark ? 'dark' : ''}`} dir={lang === 'AR' ? 'rtl' : 'ltr'}>
      <style>{CSS}</style>
      <div className="wrap">
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          {[['MIX', 'عربي/EN'], ['AR', 'عربي'], ['EN', 'EN']].map(([code, label]) => (
            <button key={code} className={`btn ${lang === code ? '' : 'ghost'}`} onClick={() => setLang(code)}>{label}</button>
          ))}
          <button className="btn ghost" aria-label="Theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
          {me && <button className="btn danger" onClick={signOut}><LogOut size={15} /> {L('Sign out', 'خروج')}</button>}
        </div>
        {children}
      </div>
    </div>
  );

  // Nothing from the app is rendered until the student signs in.
  if (authLoading) return shell(<div className="card" style={{ textAlign: 'center' }}>Loading ON CALL…</div>);
  if (!me) return shell(<Login db={db} patch={patch} onLogin={setSessionId} L={L} />);

  const roleTags = (u) => (
    <>
      {u.email === MANAGER_EMAIL && <span className="tag" style={{ color: '#f43f5e' }}>Manager</span>}
      {db.roles.filter((r) => u.roleIds.includes(r.id)).map((r) => <span key={r.id} className="tag" style={{ color: r.color }}>{r.name}</span>)}
    </>
  );
  const yearOptions = ['All Years', ...YEARS].map((y) => <option key={y}>{y}</option>);
  const visible = (y) => isManager || y === 'All Years' || y === me.year;
  const treeOf = (id) => db.trees.find((t) => t.id === id) || db.trees[0] || { name: 'Tree', nameAr: 'شجرة', petal: '#f9a8d4', deep: '#db2777' };
  const owns = (list, item) => isManager || item.price === 0 || list.includes(item.id);

  const canEditAny = can('manageCurriculum') || can('manageQuiz');
  const nav = [
    ['home', L('Home', 'الرئيسية'), Activity],
    ['chat', L('Chats', 'الشاتات'), MessageSquare],
    ['timer', L('Timer', 'المؤقت'), Timer],
    ['forest', L('Forest', 'الغابة'), Trees],
    ['quiz', L('Quiz', 'الاختبارات'), Brain],
    ['rank', L('Ranking', 'الرانكينق'), Trophy],
    ['vault', L('Files', 'الملفات'), FolderOpen],
    ['profile', L('My Profile', 'صفحتي'), UserRound],
    ...(canEditAny ? [['admin', L('Control Panel', 'لوحة التحكم'), Shield]] : []),
  ];

  // ---------- home ----------
  const xp = me.points % 200;
  const level = Math.floor(me.points / 200) + 1;
  const answered = db.quizzes.filter((q) => me.answered.includes(q.id)).length;
  const hour = riyadh.getUTCHours();

  const renderHome = () => (
    <div className="stack">
      <div className="card row" style={{ flexWrap: 'nowrap', gap: 16 }}>
        <div className="ring" style={{ background: `conic-gradient(#4aa8e8 ${xp * 1.8}deg, var(--line) 0)` }}><b>{level}</b></div>
        <div style={{ flex: 1 }} className="stack">
          <div>
            <h3>{L(`Level ${level}`, `المستوى ${level}`)}</h3>
            <p className="muted">{xp} / 200 XP • {me.points} {L('points', 'نقطة')} • {(me.minutes / 60).toFixed(1)} {L('study hours', 'ساعة مذاكرة')}</p>
          </div>
          <div className="bar"><i style={{ width: `${xp / 2}%` }} /></div>
        </div>
      </div>

      <button className="card tile hero" onClick={() => setTab('timer')}>
        <div className="row between" style={{ flexWrap: 'nowrap' }}>
          <div>
            <h2>{L('Start a Focus Session', 'ابدأ جلسة تركيز')}</h2>
            <p style={{ opacity: 0.85, marginTop: 6 }}>{L('Study, and watch your tree bloom.', 'ذاكر وشوف شجرتك تزهر.')}</p>
          </div>
          <span className="go"><Play size={18} /></span>
        </div>
        <svg className="ecg" viewBox="0 0 1100 30" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
          <path d={BEAT} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="1.5" strokeLinejoin="round" />
          <path className="sweep" d={BEAT} pathLength="100" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <button className="card tile teal stack" onClick={() => setTab('quiz')}>
        <div className="row between">
          <div className="row" style={{ flexWrap: 'nowrap', gap: 14 }}><span className="ico" style={{ color: '#1fbfa5' }}><Brain size={24} /></span><div><h3>{L('Question Bank', 'بنك الأسئلة')}</h3><p className="muted">{db.quizzes.length} {L('cases', 'كيسات')}</p></div></div>
          <span className="go" style={{ background: '#1fbfa5' }}>›</span>
        </div>
        <div className="bar"><i style={{ width: `${db.quizzes.length ? (answered / db.quizzes.length) * 100 : 0}%` }} /></div>
        <p className="muted">{answered} / {db.quizzes.length} {L('solved', 'محلولة')}</p>
      </button>

      <button className="card tile cyan row between" onClick={() => setTab('vault')}>
        <div className="row" style={{ flexWrap: 'nowrap', gap: 14 }}><span className="ico" style={{ color: '#2bbfe6' }}><FolderOpen size={24} /></span><div><h3>{L('Study Vault', 'مكتبة الملفات')}</h3><p className="muted">{db.files.filter((f) => visible(f.year)).length} {L('files', 'ملفات')}</p></div></div>
        <span className="go" style={{ background: '#2bbfe6' }}>›</span>
      </button>

      {petCard(65, true)}

      <div className="tiles">
        {[
          ['rank', Trophy, L('Ranking', 'الرانكينق'), `#${ranked.findIndex((u) => u.id === me.id) + 1}`, '#f5c451'],
          ['forest', Trees, L('My Forest', 'غابتي'), `${me.trees.filter((t) => t.status === 'grown').length} ${L('trees', 'شجرة')}`, '#1fbfa5'],
          ['chat', MessageSquare, L('Chats', 'الشاتات'), `${db.groups.filter((g) => visible(g.year)).length} ${L('groups', 'مجموعات')}`, '#4aa8e8'],
          ['timer', Timer, L('Timer', 'المؤقت'), running ? 'ON CALL' : L('Ready', 'جاهز'), '#7cc0ff'],
        ].map(([k, Icon, label, sub, color], i) => (
          <button key={k} className="card tile stack" style={{ animationDelay: `${i * 0.08}s` }} onClick={() => setTab(k)}>
            <span className="ico" style={{ color }}><Icon size={22} /></span>
            <span><strong>{label}</strong><br /><span className="muted">{sub}</span></span>
          </button>
        ))}
      </div>

    <div className="grid">
      <div className="stack">
        {can('announce') && (
          <form className="card stack" onSubmit={async (e) => {
            e.preventDefault();
            if (!ann.title.trim()) return;
            if (supabase) {
              const { error } = await supabase.from('announcements').insert({ title: ann.title.trim(), body: ann.body.trim(), study_year: ann.year, author_name: me.name });
              if (error) { console.error(error); return; }
            }
            setAnn({ title: '', body: '', year: 'All Years' });
          }}>
            <h3><Megaphone size={15} /> {L('New announcement', 'إعلان جديد')}</h3>
            <input className="field" placeholder={L('Title', 'العنوان')} value={ann.title} onChange={(e) => setAnn({ ...ann, title: e.target.value })} />
            <textarea className="field" placeholder={L('Details', 'التفاصيل')} value={ann.body} onChange={(e) => setAnn({ ...ann, body: e.target.value })} />
            <select className="field" value={ann.year} onChange={(e) => setAnn({ ...ann, year: e.target.value })}>{yearOptions}</select>
            <button className="btn">{L('Publish', 'نشر')}</button>
          </form>
        )}
        {db.announcements.filter((a) => visible(a.year)).map((a) => (
          <div key={a.id} className="card stack">
            <div className="row between">
              <h3>{a.title}</h3>
              {can('announce') && <button className="btn ghost" aria-label="Delete" onClick={async () => { if (supabase) { const { error } = await supabase.from('announcements').delete().eq('id', a.id); if (error) console.error(error); } }}><Trash2 size={14} /></button>}
            </div>
            <p>{a.body}</p>
            <p className="muted">{a.author} • {a.year}</p>
          </div>
        ))}
      </div>
      <div className="stack">
      <div className="card stack">
        <h3>{L('Students On Call', 'المتواجدون On Call')}</h3>
        {db.users.filter((u) => !u.banned).map((u) => (
          <div key={u.id} className="row between">
            <span>{u.name} <span className="muted">{u.year}</span></span>
            <span className="tag" style={{ color: running && sessionInfo.current.userId === u.id ? '#10b981' : '#94a3b8' }}>{running && sessionInfo.current.userId === u.id ? 'ON CALL' : 'Idle'}</span>
          </div>
        ))}
      </div>
      <div className="card stack">
        <h3>{L(`My blocks — ${me.year}`, `بلوكاتي — ${me.year}`)}</h3>
        <div className="nav">{['Semester 1', 'Semester 2'].map((sem) => <button key={sem} className={`chip ${homeSemester === sem ? 'on' : ''}`} onClick={() => setHomeSemester(sem)}>{sem}</button>)}</div>
        {(myBlocks.filter((b) => (b.semester || 'Semester 1') === homeSemester)).map((b) => (
          <div key={b.id} className="item">
            <strong>{b.name}</strong>
            <p className="muted">{b.subjects.join(' • ') || L('No subjects yet', 'لا توجد مواد بعد')}</p>
          </div>
        ))}
      </div>
      </div>
    </div>
    </div>
  );

  // ---------- pet ----------
  const petKind = db.pets.find((p) => p.id === me.petId) || db.pets.find((p) => p.id === 'cat') || PETS[5];
  const hunger = meter(me.fedAt, FOOD_HOURS);
  const thirst = meter(me.drankAt, WATER_HOURS);
  const petStage = stageOf(me.minutes);
  const nextStage = STAGES[petStage + 1];
  const give = (supply, stamp, level, hours, amount) => {
    if (!me[supply] || level >= 99) return;
    const after = Math.min(100, level + amount);
    updateUser(me.id, (u) => ({ [supply]: u[supply] - 1, [stamp]: Date.now() - ((100 - after) / 100) * hours * 36e5 }));
  };
  const petCard = (size = 150, mini = false) => (
    <div className={`card stack ${mini ? 'mini' : ''}`} style={{ alignItems: 'center' }}>
      <h3>{me.petName || L(petKind.name, petKind.nameAr)} <span className="tag" style={{ color: '#f59e0b' }}>{L(STAGES[petStage].en, STAGES[petStage].ar)}</span></h3>
      <PetArt kind={petKind.id} stage={petStage} sad={Math.min(hunger, thirst) < 25} size={size} />
      <div style={{ width: '100%' }} className="stack">
        {[[L('Food', 'الأكل'), hunger], [L('Water', 'الماء'), thirst]].map(([label, value]) => (
          <div key={label}><p className="muted">{label} {Math.round(value)}%</p><div className="bar"><i style={{ width: `${value}%` }} /></div></div>
        ))}
      </div>
      <div className="row">
        <button className="btn" disabled={!me.food || hunger >= 99} onClick={() => give('food', 'fedAt', hunger, FOOD_HOURS, 35)}>🍖 {L('Feed', 'أطعمه')} ({me.food || 0})</button>
        <button className="btn" disabled={!me.water || thirst >= 99} onClick={() => give('water', 'drankAt', thirst, WATER_HOURS, 40)}>💧 {L('Water', 'اسقه')} ({me.water || 0})</button>
      </div>
      <p className="muted" style={{ textAlign: 'center' }}>
        {L('Every finished study session earns food and water.', 'كل جلسة مذاكرة تكملها تعطيك أكل وماء.')}
        {nextStage && <><br />{L(`Grows at ${nextStage.hours} study hours.`, `يكبر عند ${nextStage.hours} ساعة مذاكرة.`)}</>}
      </p>
    </div>
  );

  // ---------- profile ----------
  const changePassword = async (e) => {
    e.preventDefault();
    if (pass.next.length < 6) return setPassNote(L('New password needs at least 6 characters.', 'كلمة المرور الجديدة 6 أحرف على الأقل.'));
    try {
      const { error } = await supabase.auth.updateUser({ password: pass.next });
      if (error) throw error;
      setPass({ old: '', next: '' });
      setPassNote(L('Password changed.', 'تم تغيير كلمة المرور.'));
    } catch (err) {
      setPassNote(err?.message || L('Could not change password.', 'تعذر تغيير كلمة المرور.'));
    }
  };
  const renderProfile = () => (
    <div className="grid">
      <div className="card stack">
        <h3>{L('My profile', 'صفحتي الشخصية')}</h3>
        <p className="muted" dir="ltr">{me.email}</p>
        <label className="muted">{L('Name', 'الاسم')}<input className="field" value={me.name} onChange={(e) => updateUser(me.id, () => ({ name: e.target.value }))} /></label>
        <label className="muted">{L('Year', 'السنة الدراسية')}
          <select className="field" value={me.year} onChange={(e) => updateUser(me.id, () => ({ year: e.target.value }))}>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
        </label>
        <label className="muted">{L('Region', 'المنطقة')}
          <select className="field" value={city.id} onChange={(e) => updateUser(me.id, () => ({ cityId: e.target.value }))}>{db.cities.map((c) => <option key={c.id} value={c.id}>{c.nameAr} • {c.name}</option>)}</select>
        </label>
        <div className="item stack">
          <strong>{L('Prayer times today', 'أوقات الصلاة اليوم')} — {L(city.name, city.nameAr)}</strong>
          {prayers.map((p) => <div key={p.id} className="row between"><span>{L(p.name, p.nameAr)}</span><span dir="ltr">{p.time}</span></div>)}
        </div>
        <form className="stack" onSubmit={changePassword}>
          <strong>{L('Change password', 'تغيير كلمة المرور')}</strong>
          <input className="field" type="password" placeholder={L('Current password', 'كلمة المرور الحالية')} value={pass.old} onChange={(e) => setPass({ ...pass, old: e.target.value })} />
          <input className="field" type="password" placeholder={L('New password', 'كلمة المرور الجديدة')} value={pass.next} onChange={(e) => setPass({ ...pass, next: e.target.value })} />
          <button className="btn">{L('Save', 'حفظ')}</button>
          {passNote && <p role="status">{passNote}</p>}
        </form>
      </div>
      <div className="stack">
        {petCard()}
        <div className="card stack">
          <h3>{L('Choose your pet', 'اختر حيوانك')}</h3>
          <input className="field" placeholder={L('Pet name', 'اسم حيوانك')} value={me.petName || ''} onChange={(e) => updateUser(me.id, () => ({ petName: e.target.value }))} />
          <div className="tiles" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }}>
            {db.pets.map((p) => (
              <button key={p.id} className="item tile" style={{ background: 'transparent', textAlign: 'center', borderColor: petKind.id === p.id ? '#4aa8e8' : undefined, borderWidth: 2 }} onClick={() => updateUser(me.id, () => ({ petId: p.id }))}>
                <PetArt kind={p.id} stage={2} size={66} /><br />{L(p.name, p.nameAr)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // ---------- chat ----------
  const renderChat = () => {
    const groups = db.groups.filter((g) => visible(g.year));
    const dmId = (other) => `dm:${[me.id, other].sort().join(':')}`;
    const others = db.users.filter((u) => u.id !== me.id);
    const openGroup = groups.find((g) => g.id === chatId);
    const openUser = others.find((u) => dmId(u.id) === chatId);
    const open = openGroup || openUser;
    const list = (open && db.messages[chatId]) || [];
    return (
      <div className="grid">
        <div className="card stack">
          <h3>{L('Groups', 'المجموعات')}</h3>
          {groups.map((g) => (
            <div key={g.id} className="row">
              <button className={`btn ${chatId === g.id ? '' : 'ghost'}`} style={{ flex: 1 }} onClick={() => setChatId(g.id)}># {g.name}</button>
              {(can('manageChat') || g.createdBy === me.id) && <button className="btn ghost" aria-label="Delete group" onClick={async () => { if (sure(`group-${g.id}`)) { const { error } = await supabase.from('study_groups').delete().eq('id', g.id); if (error) console.error(error); else if (chatId === g.id) setChatId('00000000-0000-4000-8000-000000000001'); } }}><Trash2 size={14} /></button>}
            </div>
          ))}
          {can('createGroups') && (
            <form className="row" onSubmit={async (e) => {
              e.preventDefault();
              if (!group.name.trim()) return;
              const { data, error } = await supabase.from('study_groups').insert({ name: group.name.trim(), study_year: group.year, created_by: sessionId }).select().single();
              if (error) { console.error(error); return; }
              setChatId(data.id);
              setGroup({ name: '', year: 'All Years' });
            }}>
              <input className="field" placeholder={L('New group name', 'اسم مجموعة جديدة')} value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} />
              <select className="field" style={{ flex: 1 }} value={group.year} onChange={(e) => setGroup({ ...group, year: e.target.value })}>{yearOptions}</select>
              <button className="btn" aria-label="Create"><Plus size={15} /></button>
            </form>
          )}
          <h3>{L('Private messages', 'رسائل خاصة')}</h3>
          {others.length === 0 && <p className="muted">{L('No other accounts yet.', 'لا توجد حسابات أخرى بعد.')}</p>}
          {others.map((u) => (
            <button key={u.id} className={`btn ${chatId === dmId(u.id) ? '' : 'ghost'}`} onClick={() => setChatId(dmId(u.id))}>{u.name}</button>
          ))}
        </div>
        <div className="card stack">
          <h3>{open ? open.name : L('Choose a chat', 'اختر محادثة')}</h3>
          <div className="stack" style={{ height: 340, overflowY: 'auto' }}>
            {list.map((m) => {
              const author = db.users.find((u) => u.id === m.userId);
              return (
                <div key={m.id} className="item">
                  <div className="row between">
                    <span className="row"><strong>{author?.name || 'Deleted'}</strong>{author && roleTags(author)}</span>
                    <span className="muted">{m.time}</span>
                  </div>
                  <div className="row between">
                    <p>{m.text}</p>
                    {(m.userId === me.id || (openGroup && can('manageChat'))) && (
                      <button className="btn ghost" aria-label="Delete message" onClick={async () => { const table = openGroup ? 'chat_messages' : 'direct_messages'; const { error } = await supabase.from(table).delete().eq('id', m.id); if (error) console.error(error); }}><Trash2 size={12} /></button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {open && (
            <form className="row" onSubmit={async (e) => {
              e.preventDefault();
              if (!msg.trim()) return;
              if (openGroup) {
                const { error } = await supabase.from('chat_messages').insert({ group_id: openGroup.id, user_id: sessionId, message: msg.trim() });
                if (error) { console.error(error); return; }
              } else if (openUser) {
                const { error } = await supabase.from('direct_messages').insert({ sender_id: sessionId, recipient_id: openUser.id, message: msg.trim() });
                if (error) { console.error(error); return; }
              }
              setMsg('');
            }}>
              <input className="field" style={{ flex: 1 }} value={msg} placeholder={L('Message', 'اكتب رسالتك')} onChange={(e) => setMsg(e.target.value)} />
              <button className="btn" aria-label="Send"><Send size={15} /></button>
            </form>
          )}
        </div>
      </div>
    );
  };

  // ---------- timer ----------
  const renderTimer = () => {
    const current = treeOf(active ? sessionInfo.current.treeId : me.treeId);
    const progress = active ? 100 * (1 - left / (sessionInfo.current.minutes * 60)) : 100;
    return (
      <div className="card stack" style={{ alignItems: 'center', maxWidth: 620, margin: '0 auto' }}>
        <Tree kind={current} progress={progress} size={220} petals={progress >= 70} />
        <div className="clock">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</div>
        <select className="field" disabled={active} value={active ? sessionInfo.current.subject : chosenSubject} onChange={(e) => setSubject(e.target.value)}>
          {mySubjects.length ? mySubjects.map((s) => <option key={s}>{s}</option>) : <option>General</option>}
        </select>
        <div className="row">
          {[15, 25, 50, 90].map((m) => (
            <button key={m} disabled={active} className={`btn ${minutes === m ? '' : 'ghost'}`} onClick={() => { setMinutes(m); resetTimer(m); }}>{m} min</button>
          ))}
        </div>
        <div className="row">
          {running
            ? <button className="btn" onClick={pause}><Pause size={15} /> {L('Pause', 'إيقاف مؤقت')}</button>
            : <button className="btn" onClick={start}><Play size={15} /> {active ? L('Resume', 'استئناف') : L('Start', 'ابدأ')}</button>}
          {active && <button className="btn danger" onClick={() => plant('withered')}><RotateCcw size={15} /> {L('Give up', 'استسلام')}</button>}
        </div>
        <button className="btn ghost" onClick={() => setAutoPause(!autoPause)}>
          {L('Pause at prayer time', 'إيقاف وقت الصلاة')}: {autoPause ? 'ON' : 'OFF'}
        </button>
      </div>
    );
  };

  // ---------- forest + store ----------
  const buy = (item, ownedKey, equipKey) => {
    if (owns(me[ownedKey], item)) return updateUser(me.id, () => ({ [equipKey]: item.id }));
    if (me.points >= item.price) {
      updateUser(me.id, (u) => ({ points: u.points - item.price, [ownedKey]: [...u[ownedKey], item.id], [equipKey]: item.id }));
    }
  };
  const shopButton = (item, ownedKey, equipKey) => {
    const owned = owns(me[ownedKey], item);
    const equipped = me[equipKey] === item.id;
    return (
      <button className={`btn ${equipped ? '' : 'ghost'}`} disabled={!owned && me.points < item.price} onClick={() => buy(item, ownedKey, equipKey)}>
        {equipped ? <><Check size={14} /> {L('In use', 'مفعّل')}</> : owned ? L('Use', 'استخدم') : <><Lock size={13} /> {item.price} pts</>}
      </button>
    );
  };
  const renderForest = () => {
    const land = db.lands.find((l) => l.id === me.landId) || db.lands[0] || { sky: '#38bdf8', grass: '#4ade80' };
    const since = forestFilter === 'today' ? new Date().setHours(0, 0, 0, 0) : forestFilter === 'week' ? Date.now() - 7 * 864e5 : 0;
    const shown = me.trees.filter((t) => t.at >= since).slice(0, 30).sort((a, b) => a.y - b.y);
    return (
      <div className="stack">
        <div className="card stack">
          <div className="row">
            {[['all', L('All', 'الكل')], ['today', L('Today', 'اليوم')], ['week', L('Week', 'الأسبوع')]].map(([k, label]) => (
              <button key={k} className={`btn ${forestFilter === k ? '' : 'ghost'}`} onClick={() => setForestFilter(k)}>{label}</button>
            ))}
          </div>
          <div dir="ltr" style={{ position: 'relative', height: 380, borderRadius: 18, overflow: 'hidden', background: `linear-gradient(${land.sky}, #e0f2fe)` }}>
            <Scenery scene={land.scene} />
            <div style={{ position: 'absolute', top: '46%', left: '14%', width: '72%', height: '40%', background: land.grass, borderRadius: '50%', boxShadow: '0 22px 0 #78350f, 0 40px 30px rgba(0,0,0,.25)' }} />
            <div style={{ position: 'absolute', left: 16, bottom: 6 }}><PetArt kind={petKind.id} stage={petStage} sad={Math.min(hunger, thirst) < 25} size={96} /></div>
            {shown.map((t) => (
              <div key={t.id} title={`${t.subject} • ${t.minutes} min`} style={{ position: 'absolute', left: `${20 + t.x * 0.6}%`, top: `${48 + t.y * 0.32}%`, transform: 'translate(-50%,-92%)' }}>
                <Tree kind={treeOf(t.treeId)} withered={t.status === 'withered'} size={84} />
              </div>
            ))}
          </div>
          {shown.length === 0 && <p className="muted">{L('Finish a session to plant your first tree.', 'أكمل جلسة لتزرع أول شجرة.')}</p>}
        </div>
        <h2>{L('Trees', 'الأشجار')} • {me.points} pts</h2>
        <div className="grid">
          {db.trees.map((t) => (
            <div key={t.id} className="card row between">
              <Tree kind={t} size={100} />
              <strong>{lang === 'EN' ? t.name : t.nameAr}</strong>
              {shopButton(t, 'ownedTrees', 'treeId')}
            </div>
          ))}
        </div>
        <h2>{L('Lands', 'الأراضي')}</h2>
        <div className="grid">
          {db.lands.map((l) => (
            <div key={l.id} className="card stack">
              <div style={{ position: 'relative', overflow: 'hidden', height: 90, borderRadius: 14, background: `linear-gradient(${l.sky}, ${l.grass})` }}><Scenery scene={l.scene} /></div>
              <div className="row between"><strong>{lang === 'AR' ? l.nameAr || l.name : l.name}{lang === 'MIX' && l.nameAr ? ` • ${l.nameAr}` : ''}</strong>{shopButton(l, 'ownedLands', 'landId')}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ---------- quiz ----------
  const renderQuiz = () => {
    const q = db.quizzes[quizNo % db.quizzes.length];
    if (!q) return <div className="card">{L('No cases yet.', 'لا توجد كيسات بعد.')}</div>;
    const right = String(q.answer).trim().toUpperCase();
    if (!quizOpen) {
      const quizYears = ['All', ...YEARS.filter((y) => db.quizzes.some((q) => q.year === y))];
      const quizSemesters = ['All', 'Semester 1', 'Semester 2'];
      const availableBlocks = ['All', ...new Set(db.quizzes.filter((q) => (quizYearFilter === 'All' || q.year === quizYearFilter) && (quizSemesterFilter === 'All' || !q.semester || q.semester === quizSemesterFilter)).map((q) => q.block).filter(Boolean))];
      const subjects = ['All', ...new Set(db.quizzes.filter((q) => (quizYearFilter === 'All' || !q.year || q.year === quizYearFilter) && (quizSemesterFilter === 'All' || !q.semester || q.semester === quizSemesterFilter) && (quizBlockFilter === 'All' || !q.block || q.block === quizBlockFilter)).map((x) => x.subject).filter(Boolean))];
      const visibleQuizzes = db.quizzes.map((q, i) => ({ q, i })).filter(({ q }) =>
        (quizYearFilter === 'All' || !q.year || q.year === quizYearFilter) &&
        (quizSemesterFilter === 'All' || !q.semester || q.semester === quizSemesterFilter) &&
        (quizBlockFilter === 'All' || !q.block || q.block === quizBlockFilter) &&
        (caseFilter === 'All' || q.subject === caseFilter));
      return (
        <div className="stack">
          <div className="card stack">
            <strong>{L('Choose your year', 'اختاري السنة')}</strong>
            <div className="nav">{quizYears.map((x) => <button key={x} className={`chip ${quizYearFilter === x ? 'on' : ''}`} onClick={() => { setQuizYearFilter(x); setQuizBlockFilter('All'); setCaseFilter('All'); }}>{x === 'All' ? L('All years', 'كل السنوات') : x}</button>)}</div>
            <strong>{L('Semester', 'السمستر')}</strong>
            <div className="nav">{quizSemesters.map((x) => <button key={x} className={`chip ${quizSemesterFilter === x ? 'on' : ''}`} onClick={() => { setQuizSemesterFilter(x); setQuizBlockFilter('All'); setCaseFilter('All'); }}>{x === 'All' ? L('Both semesters', 'كل السمسترات') : x}</button>)}</div>
            <strong>{L('Block', 'البلوك')}</strong>
            <div className="nav">{availableBlocks.map((x) => <button key={x} className={`chip ${quizBlockFilter === x ? 'on' : ''}`} onClick={() => { setQuizBlockFilter(x); setCaseFilter('All'); }}>{x === 'All' ? L('All blocks', 'كل البلوكات') : x}</button>)}</div>
            <strong>{L('Subject', 'المادة')}</strong>
            <div className="nav">{subjects.map((x) => <button key={x} className={`chip ${caseFilter === x ? 'on' : ''}`} onClick={() => setCaseFilter(x)}>{x === 'All' ? L('All subjects', 'كل المواد') : x}</button>)}</div>
          </div>
          {visibleQuizzes.map(({ q: x, i }) => (
            <button key={x.id} className="card tile line" onClick={() => { setQuizNo(i); setPicked(null); setQuizOpen(true); }}>
              <span className="ico" style={{ color: '#4aa8e8' }}><Brain size={24} /></span>
              <span className="grow"><strong dir="auto">{x.question}</strong><span className="muted">{[x.year, x.semester, x.block, x.subject].filter(Boolean).join(' • ')}</span></span>
              <span className="pill" style={{ color: '#f5c451' }}>+{x.points}</span>
              {me.answered.includes(x.id) && <span className="pill" style={{ color: '#1fbfa5' }}>{L('Solved', 'محلولة')}</span>}
            </button>
          ))}
        </div>
      );
    }
    return (
      <div className="card stack">
        <button className="btn ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setQuizOpen(false)}>{L('All cases', 'كل الكيسات')}</button>
        <div className="row between"><span className="tag">{q.subject} • +{q.points}</span><span className="muted">{(quizNo % db.quizzes.length) + 1} / {db.quizzes.length}</span></div>
        <h3 dir="auto">{q.question}</h3>
        {lang !== 'EN' && q.questionAr && <p dir="rtl">{q.questionAr}</p>}
        {['A', 'B', 'C', 'D'].map((letter) => (
          <button key={letter} dir="auto" className="btn ghost" style={{ justifyContent: 'flex-start', borderColor: picked && letter === right ? '#10b981' : picked === letter ? '#f43f5e' : undefined, borderWidth: 2 }}
            onClick={() => {
              if (picked) return;
              setPicked(letter);
              if (letter === right && !me.answered.includes(q.id)) {
                updateUser(me.id, (u) => ({ points: u.points + q.points, answered: [...u.answered, q.id] }));
              }
            }}>
            {letter}. {q[letter.toLowerCase()]}
          </button>
        ))}
        {picked && (
          <>
            <p>{picked === right ? '✅' : '❌'} {q.explanation}</p>
            <button className="btn" onClick={() => { setPicked(null); setQuizNo((quizNo + 1) % db.quizzes.length); }}>{L('Next case', 'الكيسة التالية')}</button>
          </>
        )}
      </div>
    );
  };

  // ---------- ranking ----------
  const ranked = db.users.filter((u) => !u.banned).sort((a, b) => b.minutes - a.minutes);
  const renderRank = () => (
    <div className="card stack">
      <div className="row">
        <button className={`btn ${scope === 'year' ? '' : 'ghost'}`} onClick={() => setScope('year')}>{L('My year', 'دفعتي')}</button>
        <button className={`btn ${scope === 'all' ? '' : 'ghost'}`} onClick={() => setScope('all')}>{L('Everyone', 'الكل')}</button>
      </div>
      {ranked.filter((u) => scope === 'all' || u.year === me.year).map((u, i) => (
        <div key={u.id} className="item row between">
          <span className="row"><strong>{['🥇', '🥈', '🥉'][i] || `#${i + 1}`}</strong>{u.name}{roleTags(u)}</span>
          <span className="muted">{u.year} • {(u.minutes / 60).toFixed(1)}h • {u.points} pts</span>
        </div>
      ))}
    </div>
  );

  // ---------- files ----------
  const addFile = async (e) => {
    e.preventDefault();
    const link = /^https?:\/\//.test(file.link) ? file.link : '';
    if (!file.title.trim() || (!upload && !link)) return setFileNote(L('Add a title, then choose a file or paste a link.', 'اكتب العنوان، ثم اختر ملفاً أو الصق رابطاً.'));
    if (!supabase || !sessionId) return setFileNote('سجّلي الدخول أولاً لحفظ الملفات ومشاركتها.');
    if (upload && upload.size > MAX_FILE_MB * 1048576) return setFileNote(L(`The file is larger than ${MAX_FILE_MB} MB.`, `حجم الملف أكبر من ${MAX_FILE_MB} ميجا.`));
    const id = uid();
    let storagePath = '';
    if (upload) {
      storagePath = `${sessionId}/${id}_${upload.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error: uploadError } = await supabase.storage.from('oncall-files').upload(storagePath, upload, { upsert: false, contentType: upload.type || undefined });
      if (uploadError) return setFileNote(`فشل رفع الملف: ${uploadError.message}. تأكدي من تشغيل ملف إعدادات الحفظ في Supabase.`);
    }
    const record = { id, title: file.title.trim(), subject: file.subject || chosenSubject, category: file.category, study_year: me.year, by_name: me.name, by_id: me.id, file_name: upload?.name || '', storage_path: storagePath, external_link: link };
    const { error } = await supabase.from('shared_files').insert(record);
    if (error) {
      if (storagePath) await supabase.storage.from('oncall-files').remove([storagePath]);
      return setFileNote(`تعذر حفظ بيانات الملف: ${error.message}`);
    }
    patch('files', (all) => [{ id, title: record.title, subject: record.subject, category: record.category, year: record.study_year, by: record.by_name, byId: record.by_id, fileName: record.file_name, storagePath, link }, ...all]);
    updateUser(me.id, (u) => ({ points: u.points + 20 }));
    setFile({ title: '', link: '', subject: '', category: 'Summary' });
    setUpload(null); setFileInputKey((k) => k + 1);
    setFileNote(L('File added and shared with everyone.', 'تم رفع الملف وحفظه ومشاركته مع الجميع.'));
  };
  const download = async (f) => {
    setFileNote('');
    if (!f.storagePath) return;
    const { data, error } = await supabase.storage.from('oncall-files').createSignedUrl(f.storagePath, 60);
    if (error || !data?.signedUrl) return setFileNote(`تعذر تجهيز رابط الملف: ${error?.message || 'Unknown error'}`);
    const anchor = document.createElement('a'); anchor.href = data.signedUrl; anchor.target = '_blank'; anchor.rel = 'noopener noreferrer'; document.body.appendChild(anchor); anchor.click(); anchor.remove();
  };
  const removeFile = async (f) => {
    if (!sure(`file-${f.id}`)) return;
    const { error } = await supabase.from('shared_files').delete().eq('id', f.id);
    if (error) return setFileNote(`تعذر حذف الملف: ${error.message}`);
    if (f.storagePath) {
      const { error: storageError } = await supabase.storage.from('oncall-files').remove([f.storagePath]);
      if (storageError) console.error('Storage file delete failed:', storageError);
    }
    patch('files', (all) => all.filter((x) => x.id !== f.id));
  };
  const renderVault = () => (
    <div className="grid">
      <form className="card stack" onSubmit={addFile}>
        <h3>{L('Share a file (+20 pts)', 'شارك ملفاً (+20 نقطة)')}</h3>
        <input className="field" placeholder={L('Title', 'العنوان')} value={file.title} onChange={(e) => setFile({ ...file, title: e.target.value })} />
        <label className="muted">{L(`From your device (up to ${MAX_FILE_MB} MB)`, `من جهازك (حتى ${MAX_FILE_MB} ميجا)`)}
          <input key={fileInputKey} className="field" type="file" accept={FILE_TYPES} onChange={(e) => {
            const picked = e.target.files[0] || null;
            setUpload(picked);
            if (picked && !file.title) setFile({ ...file, title: picked.name.replace(/\.[^.]+$/, '') });
          }} />
        </label>
        <input className="field" type="url" placeholder={L('Or paste a link', 'أو الصق رابطاً')} value={file.link} onChange={(e) => setFile({ ...file, link: e.target.value })} />
        <select className="field" value={file.subject || chosenSubject} onChange={(e) => setFile({ ...file, subject: e.target.value })}>
          {(mySubjects.length ? mySubjects : ['General']).map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="field" value={file.category} onChange={(e) => setFile({ ...file, category: e.target.value })}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="btn">{L('Add', 'إضافة')}</button>
        {fileNote && <p role="status">{fileNote}</p>}
      </form>
      <div className="card stack">
        <input className="field" placeholder={L('Search files', 'ابحث في الملفات')} value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="row">
          {['All', ...CATEGORIES].map((c) => <button type="button" key={c} className={`btn ${category === c ? '' : 'ghost'}`} onClick={() => setCategory(c)}>{c}</button>)}
        </div>
        {db.files.length === 0 && <p className="muted">{L('No files yet.', 'لا توجد ملفات بعد.')}</p>}
        {db.files.filter((f) => visible(f.year) && (category === 'All' || f.category === category) && `${f.title} ${f.subject}`.toLowerCase().includes(search.toLowerCase())).map((f) => (
          <div key={f.id} className="item row between">
            <div><strong>{f.title}</strong><p className="muted">{f.subject} • {f.category} • {f.year} • {f.by}</p></div>
            <div className="row">
              {f.fileName && <button className="btn" aria-label="Download" onClick={() => download(f)}><Download size={14} /></button>}
              {/^https?:\/\//.test(f.link) && <a className="btn ghost" href={f.link} target="_blank" rel="noreferrer">{L('Open link', 'فتح الرابط')}</a>}
              {(can('manageFiles') || f.byId === me.id) && <button className="btn ghost" aria-label="Delete" onClick={() => removeFile(f)}><Trash2 size={14} /></button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ---------- control panel ----------
  const adminTabs = [
    can('manageCurriculum') && ['curriculum', 'Blocks & Subjects'],
    can('manageQuiz') && ['quiz', 'Quizzes'],
    isManager && ['people', 'People'],
    isManager && ['roles', 'Roles'],
    isManager && ['content', 'Content'],
    isManager && ['app', 'App, Trees & Prayer'],
    canEditAny && ['ai', 'OnCall AI'],
  ].filter(Boolean);

  const renderAdmin = () => {
    const section = adminTabs.some(([k]) => k === adminTab) ? adminTab : adminTabs[0]?.[0];
    const blocks = (db.curriculum[adminYear] || []).filter((b) => (b.semester || 'Semester 1') === adminSemester);
    const setBlocks = (fn) => patch('curriculum', (c) => ({ ...c, [adminYear]: fn(c[adminYear] || []) }));
    const setBlock = (id, change) => setBlocks((all) => all.map((b) => (b.id === id ? { ...b, ...change(b) } : b)));
    return (
      <div className="stack">
        <div className="row">
          {adminTabs.map(([k, label]) => <button key={k} className={`btn ${section === k ? '' : 'ghost'}`} onClick={() => setAdminTab(k)}>{label}</button>)}
          {isManager && <button className="btn" onClick={saveSharedContent}>حفظ ومزامنة</button>}
        </div>

        {isManager && contentSaveState && <p className="muted" role="status">{contentSaveState}</p>}
        {section === 'curriculum' && (
          <div className="stack">
            <div className="row">
              <select className="field" style={{ maxWidth: 220 }} value={adminYear} onChange={(e) => setAdminYear(e.target.value)}>
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
              <div className="nav">{['Semester 1', 'Semester 2'].map((sem) => <button key={sem} className={`chip ${adminSemester === sem ? 'on' : ''}`} onClick={() => setAdminSemester(sem)}>{sem}</button>)}</div>
              <button className="btn" onClick={() => setBlocks((all) => [...all, { id: uid(), name: 'New block', semester: adminSemester, subjects: [] }])}><Plus size={14} /> Add block</button>
            </div>
            <div className="grid">
              {blocks.map((b) => (
                <div key={b.id} className="card stack">
                  <div className="row">
                    <input className="field" style={{ flex: 1, fontWeight: 800 }} value={b.name} onChange={(e) => setBlock(b.id, () => ({ name: e.target.value }))} />
                    <select className="field" style={{ maxWidth: 145 }} value={b.semester || 'Semester 1'} onChange={(e) => setBlock(b.id, () => ({ semester: e.target.value }))}><option>Semester 1</option><option>Semester 2</option></select>
                    <button className="btn danger" aria-label="Delete block" onClick={() => sure(`block-${b.id}`) && setBlocks((all) => all.filter((x) => x.id !== b.id))}><Trash2 size={14} /></button>
                  </div>
                  {b.subjects.map((s, i) => (
                    <div key={i} className="row">
                      <input className="field" style={{ flex: 1 }} value={s} onChange={(e) => setBlock(b.id, (x) => ({ subjects: x.subjects.map((v, j) => (j === i ? e.target.value : v)) }))} />
                      <button className="btn ghost" aria-label="Delete subject" onClick={() => setBlock(b.id, (x) => ({ subjects: x.subjects.filter((_, j) => j !== i) }))}><Trash2 size={13} /></button>
                    </div>
                  ))}
                  <button className="btn ghost" onClick={() => setBlock(b.id, (x) => ({ subjects: [...x.subjects, 'New subject'] }))}><Plus size={14} /> Add subject</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'quiz' && (
          <ListEditor title="Cases" items={db.quizzes} onChange={(v) => patch('quizzes', v)}
            blank={{ year: adminYear, semester: adminSemester, block: '', subject: '', question: '', questionAr: '', a: '', b: '', c: '', d: '', answer: 'A', explanation: '', points: 25 }}
            fields={[['year', 'Year'], ['semester', 'Semester'], ['block', 'Block'], ['subject', 'Subject'], ['question', 'Question'], ['questionAr', 'Arabic question'], ['a', 'A'], ['b', 'B'], ['c', 'C'], ['d', 'D'], ['answer', 'Correct (A-D)'], ['explanation', 'Explanation'], ['points', 'Points', 'number']]} />
        )}

        {section === 'ai' && canEditAny && (
          <div className="stack">
            <div className="card stack">
              <div className="row" style={{ alignItems: 'center' }}><Sparkles size={22} style={{ color: '#4AA8E8' }} /><div><h3>OnCall AI Admin Assistant</h3><p className="muted">مساعد الأدمن لإعداد الأسئلة ومراجعتها وتنظيم المحتوى.</p></div></div>
              <p className="muted">ارفع ملف PDF أو TXT أو MD أو CSV، أو اكتب طلبك مباشرة. الذكاء الاصطناعي يقترح التعديلات فقط؛ لن ينشر أو يحذف أو يغيّر بيانات الموقع دون موافقتك.</p>
              <label className="muted">Upload a question file (PDF / TXT / MD / CSV)
                <input className="field" type="file" accept=".pdf,.txt,.md,.csv,application/pdf,text/plain,text/markdown,text/csv" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setAiDocument(''); setAiDocumentName('');
                  if (f.size > 15 * 1024 * 1024) { setAiReply('حجم الملف أكبر من 15 MB. اختاري ملفًا أصغر.'); e.target.value = ''; return; }
                  try {
                    let extracted = '';
                    if (f.name.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf') {
                      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
                      const pages = [];
                      for (let pageNo = 1; pageNo <= pdf.numPages; pageNo += 1) {
                        const page = await pdf.getPage(pageNo);
                        const content = await page.getTextContent();
                        pages.push(content.items.map((item) => item.str || '').join(' '));
                        if (pages.join('\n').length > 120000) break;
                      }
                      extracted = pages.join('\n\n').slice(0, 120000);
                      if (!extracted.trim()) throw new Error('لم أستطع استخراج نص من هذا الـPDF. إذا كان ممسوحًا ضوئيًا كصور، نحتاج OCR.');
                    } else {
                      extracted = await f.text();
                    }
                    setAiDocument(extracted); setAiDocumentName(f.name);
                    setAiReply(`تم استخراج النص من ${f.name} بنجاح. اكتب المطلوب من المساعد.`);
                  } catch (err) {
                    setAiReply(`تعذر قراءة الملف: ${err?.message || 'Unknown error'}`);
                  }
                }} />
              </label>
              {aiDocumentName && <p className="tag">{aiDocumentName} • {aiDocument.length.toLocaleString()} characters</p>}
              <textarea className="field" rows={4} value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="مثلاً: حوّل الأسئلة إلى MCQs، راجع الإجابات، واكتشف الأسئلة المكررة..." />
              <button className="btn" disabled={aiBusy || (!aiPrompt.trim() && !aiDocument)} onClick={async () => {
                if (!supabase) { setAiReply('Supabase is not configured.'); return; }
                setAiBusy(true); setAiReply('جاري تجهيز الرد...');
                try {
                  const { data, error } = await supabase.functions.invoke('oncall-ai-admin', { body: { message: aiPrompt.trim(), documentText: aiDocument, documentName: aiDocumentName } });
                  if (error) throw error;
                  setAiReply(data?.reply || data?.text || 'وصل رد فارغ من خدمة الذكاء الاصطناعي.');
                } catch (err) { setAiReply(`تعذر الاتصال بخدمة OnCall AI: ${err?.message || 'Unknown error'}. تأكد من نشر Edge Function باسم oncall-ai-admin وإضافة مفتاح AI في Supabase Secrets.`); }
                finally { setAiBusy(false); }
              }}><Sparkles size={15} /> {aiBusy ? 'Working…' : 'Ask OnCall AI'}</button>
            </div>
            {aiReply && <div className="card stack"><h3>AI response</h3><pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', font: 'inherit', margin: 0 }}>{aiReply}</pre></div>}
          </div>
        )}

        {section === 'people' && (
          <div className="card stack">
            <h3>Accounts ({db.users.length})</h3>
            {db.users.map((u) => (
              <div key={u.id} className="item stack">
                <div className="row">
                  <input className="field" style={{ flex: 1 }} value={u.name} onChange={(e) => updateUser(u.id, () => ({ name: e.target.value }))} />
                  <select className="field" style={{ width: 140 }} value={u.year} onChange={(e) => updateUser(u.id, () => ({ year: e.target.value }))}>
                    {YEARS.map((y) => <option key={y}>{y}</option>)}
                  </select>
                  <label className="muted">Points <input className="field" type="number" style={{ width: 90 }} value={u.points} onChange={(e) => updateUser(u.id, () => ({ points: Number(e.target.value) }))} /></label>
                  <label className="muted">Minutes <input className="field" type="number" style={{ width: 90 }} value={u.minutes} onChange={(e) => updateUser(u.id, () => ({ minutes: Number(e.target.value) }))} /></label>
                </div>
                <p className="muted">{u.email}</p>
                <div className="row">
                  {db.roles.map((r) => {
                    const has = u.roleIds.includes(r.id);
                    return (
                      <button key={r.id} className="tag" style={{ cursor: 'pointer', color: has ? '#fff' : r.color, background: has ? r.color : 'transparent' }}
                        onClick={() => updateUser(u.id, (x) => ({ roleIds: has ? x.roleIds.filter((i) => i !== r.id) : [...x.roleIds, r.id] }))}>
                        {r.name}
                      </button>
                    );
                  })}
                  {u.email !== MANAGER_EMAIL && (
                    <>
                      <button className="btn ghost" onClick={() => updateUser(u.id, (x) => ({ banned: !x.banned }))}>{u.banned ? 'Unblock' : 'Block'}</button>
                      <button className="btn danger" onClick={() => sure(`user-${u.id}`) && patch('users', (all) => all.filter((x) => x.id !== u.id))}>Delete</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {section === 'roles' && (
          <div className="stack">
            <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => patch('roles', (r) => [...r, { id: uid(), name: 'New role', color: '#34d399', perms: [] }])}><Plus size={14} /> Create role</button>
            <div className="grid">
              {db.roles.map((r) => {
                const setRole = (change) => patch('roles', (all) => all.map((x) => (x.id === r.id ? { ...x, ...change } : x)));
                return (
                  <div key={r.id} className="card stack">
                    <div className="row">
                      <input type="color" aria-label="Role color" value={r.color} onChange={(e) => setRole({ color: e.target.value })} />
                      <input className="field" style={{ flex: 1, color: r.color, fontWeight: 800 }} value={r.name} onChange={(e) => setRole({ name: e.target.value })} />
                      {r.id !== 'student' && <button className="btn danger" aria-label="Delete role" onClick={() => sure(`role-${r.id}`) && patch('roles', (all) => all.filter((x) => x.id !== r.id))}><Trash2 size={14} /></button>}
                    </div>
                    {Object.entries(PERMS).map(([key, label]) => (
                      <label key={key} className="row">
                        <input type="checkbox" checked={r.perms.includes(key)} onChange={(e) => setRole({ perms: e.target.checked ? [...r.perms, key] : r.perms.filter((p) => p !== key) })} />
                        {label}
                      </label>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === 'content' && (
          <div className="stack">
            <ListEditor title="Announcements" items={db.announcements} onChange={(v) => patch('announcements', v)} fields={[['title', 'Title'], ['body', 'Details'], ['year', 'Year'], ['author', 'Author']]} />
            <ListEditor title="Groups" items={db.groups} onChange={(v) => patch('groups', v)} fields={[['name', 'Name'], ['year', 'Year']]} />
            <ListEditor title="Files" items={db.files} onChange={(v) => patch('files', v)} fields={[['title', 'Title'], ['link', 'Link'], ['subject', 'Subject'], ['year', 'Year']]} />
          </div>
        )}

        {section === 'app' && (
          <div className="stack">
            <div className="card stack">
              <h3>App</h3>
              {[['appName', 'Name'], ['tagline', 'Tagline']].map(([k, label]) => (
                <label key={k} className="muted">{label}<input className="field" value={db.settings[k]} onChange={(e) => patch('settings', (s) => ({ ...s, [k]: e.target.value }))} /></label>
              ))}
            </div>
            <ListEditor title="Trees" items={db.trees} onChange={(v) => patch('trees', v)} blank={{ name: 'New tree', nameAr: 'شجرة جديدة', price: 100, petal: '#fda4af', deep: '#e11d48' }}
              fields={[['name', 'Name'], ['nameAr', 'Arabic name'], ['price', 'Price', 'number'], ['petal', 'Petal', 'color'], ['deep', 'Shade', 'color']]} />
            <ListEditor title="Lands" items={db.lands} onChange={(v) => patch('lands', v)} blank={{ name: 'New land', price: 100, sky: '#38bdf8', grass: '#4ade80' }}
              fields={[['name', 'Name'], ['price', 'Price', 'number'], ['sky', 'Sky', 'color'], ['grass', 'Grass', 'color']]} />
            <ListEditor title="Prayer names & fine-tuning" items={db.prayers} onChange={(v) => patch('prayers', v.length === 5 ? v : db.prayers)} fields={[['name', 'Name'], ['nameAr', 'Arabic name'], ['adjust', 'Adjust (minutes)', 'number']]} />
            <ListEditor title="Cities" items={db.cities} onChange={(v) => patch('cities', v)} blank={{ name: 'New city', nameAr: 'مدينة جديدة', lat: 24.7, lng: 46.7 }}
              fields={[['name', 'Name'], ['nameAr', 'Arabic name'], ['lat', 'Latitude', 'number'], ['lng', 'Longitude', 'number']]} />
            <ListEditor title="Pet names" items={db.pets} onChange={(v) => patch('pets', v)} fields={[['name', 'Name'], ['nameAr', 'Arabic name']]} />
          </div>
        )}
      </div>
    );
  };

  const pages = { home: renderHome, chat: renderChat, timer: renderTimer, forest: renderForest, quiz: renderQuiz, rank: renderRank, vault: renderVault, profile: renderProfile, admin: renderAdmin };
  const current = nav.some(([k]) => k === tab) ? tab : 'home';

  return shell(
    <div className="stack">
      <div className="row between top">
        <div>
          <p className="kicker">{db.settings.appName}</p>
          <p className="muted" dir="ltr">{now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Riyadh' })}</p>
        </div>
        <div className="led" dir="ltr">{hhmm}</div>
      </div>
      <div className="row between">
        <span className="row">
          <span className="dot" />
          <strong>{hour < 12 ? L('Good morning', 'صباح الخير') : L('Good evening', 'مساء الخير')}, {me.name}</strong>
          <span className="muted">{me.year}</span> {roleTags(me)}
        </span>
        {nextPrayer && (
          <span className="muted row"><Clock size={14} /> {L(city.name, city.nameAr)} • {L(nextPrayer.name, nextPrayer.nameAr)} <strong dir="ltr">{nextPrayer.time}</strong> <span dir="ltr">-{Math.floor(toPrayer / 60)}h {toPrayer % 60}m</span></span>
        )}
      </div>
      <nav className="nav">
        {nav.map(([k, label, Icon]) => (
          <button key={k} className={`btn ${current === k ? '' : 'ghost'}`} style={{ whiteSpace: 'nowrap' }} onClick={() => setTab(k)}><Icon size={15} /> {label}</button>
        ))}
      </nav>
      {current !== 'home' && (
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <button className="btn ghost back" aria-label="Back" onClick={() => { setQuizOpen(false); setTab('home'); }}>{lang === 'AR' ? '›' : '‹'}</button>
          <h1 className="title">{nav.find(([k]) => k === current)[1]}</h1>
        </div>
      )}
      {pages[current]()}
    </div>
  );
}
