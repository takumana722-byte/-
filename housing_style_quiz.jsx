import React, { useState, useMemo } from "react";

// HousingStyleQuiz.jsx
// Single-file React component (mobile-first) that implements the 7-question
// 5-point quiz and calculates the 7 design-type scores instantly.
// Tailwind CSS utility classes are used for styling (assumes Tailwind is available).
// How to use:
// 1. Drop this file into a React app (Vite / Create React App) and import it in App.jsx.
// 2. Make sure Tailwind CSS is configured in your project. If not using Tailwind,
//    simple inline styles/className swaps will work.

const QUESTIONS = [
  "休日は家でゆっくり過ごすより、家族で光がたっぷり差し込むリビングでのんびり過ごすことが多い。",
  "家具や小物は長く使える質実剛健なものを選びがちで、ちょっとした“味”がついていると愛着が湧く。",
  "家にいるときは、落ち着いた色調や昔ながらの素材に囲まれていると安心する。",
  "部屋はすっきり見せたいので、見せる収納より収納の中にきちんと仕舞うことを重視する。",
  "来客時は、軽やかで明るい雰囲気（白っぽい壁や自然光）があると気持ちよく感じる。",
  "家ではテクスチャーや素材そのもの（むき出しの床やコンクリート、鉄など）を見せるインテリアが好きだ。",
  "小物や家具はどこか柔らかさや丸みのあるもの、古き良き雰囲気のあるものを選ぶことが多い。",
];

const TYPES = [
  { key: "N", name: "ナチュラル", desc: "木や自然素材を使った、あたたかみのある住まい" },
  { key: "M", name: "モダン", desc: "シンプルで洗練されたデザイン" },
  { key: "H", name: "北欧", desc: "明るく開放的、自然光と調和する暮らし" },
  { key: "W", name: "和モダン", desc: "落ち着きと和の美しさを大切にする" },
  { key: "R", name: "リゾート", desc: "非日常のような開放感を楽しむ住まい" },
  { key: "I", name: "インダストリアル", desc: "素材感・無骨さを楽しむ空間" },
  { key: "F", name: "フレンチナチュラル", desc: "可愛らしく明るいアンティーク感のある空間" },
];

// Weight table from the previous design (integers 0..2)
const WEIGHTS = [
  /* Q1 */ { N: 1, M: 0, H: 2, W: 0, R: 2, I: 0, F: 0 },
  /* Q2 */ { N: 2, M: 0, H: 0, W: 0, R: 0, I: 2, F: 1 },
  /* Q3 */ { N: 0, M: 0, H: 2, W: 0, R: 1, I: 0, F: 0 },
  /* Q4 */ { N: 0, M: 2, H: 0, W: 0, R: 0, I: 1, F: 0 },
  /* Q5 */ { N: 0, M: 0, H: 2, W: 0, R: 2, I: 0, F: 0 },
  /* Q6 */ { N: 0, M: 1, H: 0, W: 0, R: 0, I: 2, F: 0 },
  /* Q7 */ { N: 1, M: 0, H: 0, W: 1, R: 0, I: 0, F: 2 },
];

function computeScores(answers) {
  // answers: array of numbers 1..5 or null
  const scores = { N: 0, M: 0, H: 0, W: 0, R: 0, I: 0, F: 0 };
  for (let i = 0; i < QUESTIONS.length; i++) {
    const a = answers[i];
    if (!a) continue;
    const w = WEIGHTS[i];
    for (const t of Object.keys(scores)) {
      scores[t] += a * (w[t] || 0);
    }
  }
  return scores;
}

function getTopTypes(scores) {
  const entries = Object.entries(scores);
  entries.sort((a, b) => b[1] - a[1]);
  const topScore = entries[0][1];
  const top = entries.filter((e) => e[1] === topScore).map((e) => e[0]);
  return { ordered: entries, top, topScore };
}

export default function HousingStyleQuiz() {
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null));
  const [showResult, setShowResult] = useState(false);

  const scores = useMemo(() => computeScores(answers), [answers]);
  const { ordered, top } = useMemo(() => getTopTypes(scores), [scores]);

  const percentScores = useMemo(() => {
    // normalize to a percent for display (simple min-max based on possible max)
    // max per question is 5 * max weight per question (which is 2). But since weights vary,
    // compute theoretical max
    const maxPossible = WEIGHTS.reduce((acc, w) => {
      for (const k of Object.keys(w)) acc[k] = (acc[k] || 0) + 5 * (w[k] || 0);
      return acc;
    }, {});
    const out = {};
    for (const t of Object.keys(scores)) {
      const max = maxPossible[t] || 1;
      out[t] = Math.round((scores[t] / max) * 100);
    }
    return out;
  }, [scores]);

  const handleAnswer = (qIndex, val) => {
    const copy = answers.slice();
    copy[qIndex] = val;
    setAnswers(copy);
  };

  const handleReset = () => {
    setAnswers(Array(QUESTIONS.length).fill(null));
    setShowResult(false);
  };

  const handleAutoResult = () => {
    setShowResult(true);
  };

  // UI
  return (
    <div className="max-w-xl mx-auto p-4 bg-white shadow-lg rounded-lg">
      <header className="mb-4">
        <h1 className="text-2xl font-bold">あなたの理想の住まいスタイル診断</h1>
        <p className="text-sm text-gray-600 mt-1">各設問を1〜5で選んでください（スマホで簡単に回答できます）。</p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShowResult(true);
        }}
      >
        <ol className="space-y-4">
          {QUESTIONS.map((q, i) => (
            <li key={i} className="border rounded-lg p-3">
              <div className="mb-2 text-sm text-gray-800">{i + 1}. {q}</div>
              <div className="flex justify-between items-center text-xs text-gray-500 mb-2">
                <span>1＝まったくそう思わない</span>
                <span>5＝とてもそう思う</span>
              </div>
              <div className="flex gap-2 justify-between">
                {[1,2,3,4,5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => handleAnswer(i, n)}
                    className={`flex-1 py-2 rounded-md border hover:shadow-sm focus:outline-none ${answers[i]===n ? 'bg-blue-600 text-white' : 'bg-gray-50'}`}
                    aria-pressed={answers[i]===n}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-green-600 text-white py-2 rounded-md font-medium"
          >
            結果を見る
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 border py-2 rounded-md"
          >
            リセット
          </button>
          <button
            type="button"
            onClick={handleAutoResult}
            className="px-3 border rounded-md"
            title="途中でも結果を確認"
          >
            プレビュー
          </button>
        </div>
      </form>

      {/* Result area */}
      {showResult && (
        <section className="mt-6 border-t pt-4">
          <h2 className="text-xl font-semibold">診断結果</h2>
          <div className="mt-3 grid grid-cols-1 gap-3">
            {/* Top type */}
            <div className="p-3 bg-gray-50 rounded-md">
              <div className="text-sm text-gray-600">あなたに最も近いスタイル</div>
              <div className="mt-1 text-lg font-bold">{TYPES.find(t=>t.key===top[0])?.name || '—'}</div>
              <div className="text-sm text-gray-700 mt-1">{TYPES.find(t=>t.key===top[0])?.desc}</div>
            </div>

            {/* All scores */}
            <div>
              <div className="text-sm text-gray-600">タイプ別スコア（参考）</div>
              <ul className="mt-2 space-y-2">
                {ordered.map(([k, v]) => {
                  const t = TYPES.find(x=>x.key===k);
                  return (
                    <li key={k} className="flex items-center gap-3">
                      <div className="w-24 text-sm">{t?.name}</div>
                      <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div style={{ width: `${percentScores[k]}%` }} className="h-full rounded-full bg-gradient-to-r from-green-400 to-blue-500"></div>
                      </div>
                      <div className="w-12 text-right text-sm">{percentScores[k]}%</div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="text-xs text-gray-500">※この診断は簡易診断です。詳しい提案はスタッフまで。</div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  // simple share: copy result text to clipboard
                  const topName = TYPES.find(t=>t.key===top[0])?.name || '—';
                  const text = `診断結果：${topName}。詳しくはブースのスタッフにお声がけください。`;
                  navigator.clipboard?.writeText(text).then(()=> alert('結果をコピーしました（共有用）'));
                }}
                className="flex-1 border py-2 rounded-md text-sm"
              >結果をコピー</button>

              <button
                onClick={() => window.print()}
                className="flex-1 bg-blue-600 text-white py-2 rounded-md text-sm"
              >印刷</button>
            </div>
          </div>
        </section>
      )}

      <footer className="mt-6 text-xs text-gray-500">
        <div>※ ブース用にカスタマイズ可能（ロゴ、色、A4レイアウトのPDF出力など）。</div>
      </footer>
    </div>
  );
}
