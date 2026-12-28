'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { CHEAT_SECTIONS } from '../../../data/cheatsheet'

type Stats = Record<string, { asked: number; correct: number }>
const STATS_KEY = 'aws-cheat-test-stats'

function loadStats(): Stats {
  try { return JSON.parse(localStorage.getItem(STATS_KEY) || '{}') } catch { return {} }
}
function recordAnswer(section: string, ok: boolean) {
  const st = loadStats()
  const cur = st[section] ?? { asked: 0, correct: 0 }
  st[section] = { asked: cur.asked + 1, correct: cur.correct + (ok ? 1 : 0) }
  localStorage.setItem(STATS_KEY, JSON.stringify(st))
}

interface Q {
  section: string
  stem: string
  options: string[]
  answer: number
  explain: string
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function build(options: string[], correct: string, pool: string[]): { options: string[]; answer: number } | null {
  const distractors = shuffle([...new Set(pool)].filter(p => p && p !== correct)).slice(0, 3)
  if (distractors.length < 3) return null
  const opts = shuffle([correct, ...distractors])
  return { options: opts, answer: opts.indexOf(correct) }
}

function generate(sectionIds: string[]): Q[] {
  const out: Q[] = []
  for (const s of CHEAT_SECTIONS) {
    if (!sectionIds.includes(s.id)) continue
    for (const b of s.blocks) {
      if (b.type === 'table') {
        for (let c = 1; c < b.headers.length; c++) {
          if (!b.headers[c]) continue
          const pool = b.rows.map(r => r[c])
          b.rows.forEach(r => {
            if (!r[0] || !r[c]) return
            if (/^(yes|no|none)$/i.test(r[c].trim())) return // trivial / guessable
            const built = build([], r[c], pool)
            if (!built) return
            const stem = b.headers[0]
              ? `${b.title ?? s.title} — ${b.headers[0]}: “${r[0]}”. What is its “${b.headers[c]}”?`
              : `${b.title ?? s.title} — ${b.headers[c]}: which describes “${r[0]}”?`
            out.push({
              section: s.title,
              stem,
              ...built,
              explain: `${b.headers[c] || s.title} · ${r[0]} → ${r[c]}`,
            })
          })
        }
      } else if (b.type === 'traps') {
        const pool = b.items.map(i => i.correct)
        b.items.forEach(i => {
          const built = build([], i.correct, pool)
          if (!built) return
          out.push({
            section: s.title,
            stem: `Exam scenario: ${i.trap}. What is the correct answer?`,
            ...built,
            explain: i.correct,
          })
        })
      }
    }
  }
  return out
}

export default function CheatSheetTest() {
  const [selected, setSelected] = useState<string[]>(CHEAT_SECTIONS.map(s => s.id))
  const [count, setCount] = useState(15)
  const [qs, setQs] = useState<Q[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<Q[]>([])
  const [stats, setStats] = useState<Stats>({})
  useEffect(() => { setStats(loadStats()) }, [qs])

  const start = (ids = selected, n = count) => {
    const all = shuffle(generate(ids)).slice(0, n)
    setQs(all); setIdx(0); setPick(null); setScore(0); setMissed([])
  }

  const toggle = (id: string) =>
    setSelected(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]))

  if (!qs) {
    const available = generate(selected).length
    const pct = (t: string) => Math.round((stats[t].correct / stats[t].asked) * 100)
    const weak = CHEAT_SECTIONS.filter(x => !stats[x.title]?.asked || pct(x.title) < 70).map(x => x.id)
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cheat Sheet Test</h1>
          <p className="text-gray-500 text-sm mt-1">Questions generated directly from the cheat sheet. {available} available for your selection.</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-gray-700">Sections</label>
              <button className="text-xs text-blue-600" onClick={() => setSelected(selected.length === CHEAT_SECTIONS.length ? [] : CHEAT_SECTIONS.map(s => s.id))}>
                {selected.length === CHEAT_SECTIONS.length ? 'Clear all' : 'Select all'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {CHEAT_SECTIONS.map(s => (
                <button key={s.id} onClick={() => toggle(s.id)}
                  className={`px-3 py-1.5 rounded-lg border-2 text-sm ${selected.includes(s.id) ? 'border-blue-500 bg-blue-50 text-blue-900' : 'border-gray-200 text-gray-600'}`}>
                  {s.title}
                  {stats[s.title]?.asked ? (
                    <span className={`ml-1.5 text-xs ${pct(s.title) < 70 ? 'text-red-600' : 'text-green-700'}`}>{pct(s.title)}%</span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Number of questions</label>
            <div className="flex gap-2">
              {[10, 15, 25, 50].map(n => (
                <button key={n} onClick={() => setCount(n)}
                  className={`px-4 py-2 rounded-lg border-2 text-sm font-medium ${count === n ? 'border-blue-500 bg-blue-50 text-blue-900' : 'border-gray-200 text-gray-700'}`}>{n}</button>
              ))}
            </div>
          </div>
          <button disabled={available === 0} onClick={() => start()}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold text-sm hover:bg-blue-700 disabled:opacity-40">
            Start Test
          </button>
          {weak.length > 0 && weak.length < CHEAT_SECTIONS.length && (
            <button onClick={() => { setSelected(weak); start(weak) }}
              className="w-full py-2.5 border-2 border-amber-400 bg-amber-50 text-amber-900 rounded-lg font-semibold text-sm hover:bg-amber-100">
              Focus on weak / untested sections ({weak.length})
            </button>
          )}
          <p className="text-xs text-gray-400 text-center">Percentages are your lifetime accuracy per section (red = under 70%), saved in this browser.</p>
          <Link href="/cheatsheet" className="block text-center text-sm text-gray-500 hover:text-gray-800">← Back to cheat sheet</Link>
        </div>
      </div>
    )
  }

  if (idx >= qs.length) {
    const pct = qs.length ? Math.round((score / qs.length) * 100) : 0
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          <div className="text-4xl font-bold text-gray-900">{score} / {qs.length}</div>
          <div className="text-gray-500 text-sm mt-1">{pct}%</div>
          <div className="flex gap-2 justify-center mt-4">
            <button onClick={() => start()} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold">New test</button>
            <button onClick={() => setQs(null)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">Change sections</button>
            <Link href="/cheatsheet" className="px-4 py-2 border border-gray-200 rounded-lg text-sm">Cheat sheet</Link>
          </div>
        </div>
        {missed.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h2 className="font-semibold text-gray-900 text-sm">Review missed ({missed.length})</h2>
            {missed.map((m, i) => (
              <div key={i} className="text-sm border-b border-gray-100 last:border-0 pb-3">
                <div className="text-xs text-gray-400">{m.section}</div>
                <div className="text-gray-800">{m.stem}</div>
                <div className="text-green-800 bg-green-50 rounded px-2 py-1 mt-1">{m.options[m.answer]}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const q = qs[idx]
  const answered = pick !== null
  const choose = (i: number) => {
    if (answered) return
    setPick(i)
    recordAnswer(q.section, i === q.answer)
    if (i === q.answer) setScore(s => s + 1)
    else setMissed(m => [...m, q])
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>Question {idx + 1} of {qs.length} · {q.section}</span>
        <span>Score {score}</span>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <p className="text-gray-900 font-medium">{q.stem}</p>
        <div className="space-y-2">
          {q.options.map((o, i) => {
            const state = !answered ? 'border-gray-200 hover:border-gray-300'
              : i === q.answer ? 'border-green-500 bg-green-50'
              : i === pick ? 'border-red-400 bg-red-50' : 'border-gray-200 opacity-60'
            return (
              <button key={i} onClick={() => choose(i)} className={`w-full text-left px-4 py-3 rounded-lg border-2 text-sm text-gray-800 ${state}`}>{o}</button>
            )
          })}
        </div>
        {answered && (
          <div className="flex items-center justify-between">
            <span className={`text-sm font-medium ${pick === q.answer ? 'text-green-700' : 'text-red-700'}`}>
              {pick === q.answer ? 'Correct' : `Incorrect — ${q.explain}`}
            </span>
            <button onClick={() => { setIdx(idx + 1); setPick(null) }} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold">
              {idx + 1 === qs.length ? 'Finish' : 'Next'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
