import { useEffect, useState } from 'react'
import PixelCat from './PixelCat'
import useStoredState from './useStoredState'
import './App.css'

const CATS = [
  { id: 'cheese', name: '치즈', color: 'orange', intro: '호기심 많은 주황 고양이. 간식 소리에 제일 먼저 달려와요.' },
  { id: 'kkamang', name: '까망', color: 'black', intro: '조용하고 느긋한 검은 고양이. 노란 눈으로 늘 지켜보고 있어요.' },
]

const MEOWS = ['냥!', '냐옹~', '골골골…', '냥냥!', '미야~']
const MAX_FOOD = 5
const MINUTE = 60 * 1000
const BASE_HUNGER_MS = 20 * MINUTE // at Lv.1, one step hungrier every 20 minutes
const MIN_HUNGER_MS = 5 * MINUTE
const HUNGER_SPEEDUP = 0.85 // each level gets hungry 15% sooner
const PETS_PER_LEVEL = 10
const MAX_LOG = 30

const freshCats = () =>
  Object.fromEntries(CATS.map((c) => [c.id, { pets: 0, food: 3, foodAt: Date.now() }]))

const levelOf = (pets) => 1 + Math.floor(pets / PETS_PER_LEVEL)

// A cat that has grown a level eats more, so it gets hungry sooner.
const hungerMs = (level) =>
  Math.max(MIN_HUNGER_MS, Math.round(BASE_HUNGER_MS * HUNGER_SPEEDUP ** (level - 1)))

// Food goes down while time passes, even with the page closed.
const currentFood = (cat, now) =>
  Math.max(0, cat.food - Math.floor((now - cat.foodAt) / hungerMs(levelOf(cat.pets))))

// When the hunger speed changes, carry over the food eaten so far and the
// progress toward the next step, so the meter does not jump.
const rebaseFood = (cat, fromMs, toMs, now) => {
  const elapsed = Math.max(0, now - cat.foodAt)
  const steps = Math.floor(elapsed / fromMs)
  const partial = (elapsed - steps * fromMs) / fromMs
  return { food: Math.max(0, cat.food - steps), foodAt: now - partial * toMs }
}

function useNow(interval = 30000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(id)
  }, [interval])
  return now
}

function useBlink(delay) {
  const [blinking, setBlinking] = useState(false)
  useEffect(() => {
    let blinkTimeout
    let id
    const start = setTimeout(() => {
      id = setInterval(() => {
        setBlinking(true)
        blinkTimeout = setTimeout(() => setBlinking(false), 180)
      }, 3200)
    }, delay)
    return () => {
      clearTimeout(start)
      clearInterval(id)
      clearTimeout(blinkTimeout)
    }
  }, [delay])
  return blinking
}

// Today shows just the time; older entries show the date.
function formatTime(t) {
  const d = new Date(t)
  const isToday = d.toDateString() === new Date().toDateString()
  return isToday
    ? d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })
}

function CatCard({ cat, state, now, delay, onPet, onFeed }) {
  const blinking = useBlink(delay)
  const [message, setMessage] = useState('쓰다듬어 줘!')
  const [hearts, setHearts] = useState([])
  const [fish, setFish] = useState([])

  const food = currentFood(state, Math.max(now, state.foodAt))
  const level = levelOf(state.pets)
  const levelProgress = (state.pets % PETS_PER_LEVEL) / PETS_PER_LEVEL

  const burst = (setList, ms) => {
    const item = { id: Date.now() + Math.random(), x: Math.random() * 120 - 60 }
    setList((list) => [...list, item])
    setTimeout(() => setList((list) => list.filter((v) => v.id !== item.id)), ms)
  }

  const pet = () => {
    const next = state.pets + 1
    onPet()
    setMessage(MEOWS[next % MEOWS.length])
    burst(setHearts, 1200)
  }

  const feed = () => {
    if (food >= MAX_FOOD) {
      setMessage('배불러~')
      return
    }
    onFeed()
    setMessage(food + 1 >= MAX_FOOD ? '배불러~ 고마워!' : '냠냠!')
    burst(setFish, 700)
  }

  return (
    <article className="cat-card">
      <button
        type="button"
        className="cat-stage"
        onClick={pet}
        aria-label={`${cat.name} 쓰다듬기`}
      >
        <span className="bubble">{food === 0 ? '배고파…' : message}</span>
        <span className="cat-figure" style={{ animationDelay: `${delay}ms` }}>
          <PixelCat color={cat.color} blinking={blinking} />
        </span>
        {hearts.map((h) => (
          <span key={h.id} className="heart" style={{ '--x': `${h.x}px` }} aria-hidden="true">
            ♥
          </span>
        ))}
        {fish.map((f) => (
          <span key={f.id} className="fish" aria-hidden="true">
            🐟
          </span>
        ))}
      </button>

      <div className="cat-info">
        <div className="cat-title">
          <h3>{cat.name}</h3>
          <span className="badge">{`Lv.${level}`}</span>
        </div>
        <p className="cat-intro">{cat.intro}</p>

        <dl className="stats">
          <div>
            <dt>쓰다듬은 횟수</dt>
            <dd>{`${state.pets}번`}</dd>
          </div>
          <div>
            <dt>배부름</dt>
            <dd>
              <span className="meter" role="img" aria-label={`배부름 ${food}/${MAX_FOOD}`}>
                {Array.from({ length: MAX_FOOD }, (_, i) => (
                  <span key={i} className={i < food ? 'pip full' : 'pip'} />
                ))}
              </span>
            </dd>
          </div>
          <div>
            <dt>배고파지는 간격</dt>
            <dd>{`${Math.round(hungerMs(level) / MINUTE)}분마다 1칸`}</dd>
          </div>
          <div>
            <dt>친밀도</dt>
            <dd>
              <span
                className="bar"
                role="img"
                aria-label={`다음 레벨까지 ${Math.round(levelProgress * 100)}%`}
              >
                <span style={{ width: `${levelProgress * 100}%` }} />
              </span>
            </dd>
          </div>
        </dl>

        <div className="actions">
          <button type="button" className="btn btn-line" onClick={pet}>
            ✋ 쓰다듬기
          </button>
          <button type="button" className="btn btn-fill" onClick={feed}>
            🍚 밥 주기
          </button>
        </div>
      </div>
    </article>
  )
}

function App() {
  const now = useNow()
  const [cats, setCats] = useStoredState('pixel-cats:v1', freshCats())
  const [log, setLog] = useStoredState('pixel-cats:log:v1', [])
  const [filter, setFilter] = useState('all')

  const addLog = (catId, action) =>
    setLog((list) =>
      [{ id: Date.now() + Math.random(), catId, action, at: Date.now() }, ...list].slice(0, MAX_LOG),
    )

  const petCat = (id) => {
    setCats((all) => {
      const cat = all[id]
      const pets = cat.pets + 1
      const before = levelOf(cat.pets)
      const after = levelOf(pets)
      const food =
        after === before ? {} : rebaseFood(cat, hungerMs(before), hungerMs(after), Date.now())
      return { ...all, [id]: { ...cat, ...food, pets } }
    })
    addLog(id, 'pet')
  }

  const feedCat = (id) => {
    setCats((all) => {
      const at = Date.now()
      const food = Math.min(MAX_FOOD, currentFood(all[id], at) + 1)
      return { ...all, [id]: { ...all[id], food, foodAt: at } }
    })
    addLog(id, 'feed')
  }

  const reset = () => {
    if (window.confirm('쓰다듬은 횟수, 배부름, 기록을 모두 처음으로 되돌릴까요?')) {
      setCats(freshCats())
      setLog([])
    }
  }

  const nameOf = (id) => CATS.find((c) => c.id === id)?.name ?? id
  const shownLog = filter === 'all' ? log : log.filter((l) => l.catId === filter)
  const totalPets = CATS.reduce((sum, c) => sum + (cats[c.id]?.pets ?? 0), 0)

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="logo">
            <span className="logo-mark" aria-hidden="true">
              <PixelCat color="orange" />
            </span>
            픽셀 고양이
          </a>
          <nav className="nav" aria-label="주요 메뉴">
            <a href="#cats">고양이</a>
            <a href="#log">기록</a>
            <a href="#guide">안내</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-inner">
            <div className="hero-text">
              <p className="eyebrow">작은 픽셀 친구 키우기</p>
              <h1>
                치즈와 까망이를
                <br />
                돌봐 주세요
              </h1>
              <p className="lead">
                쓰다듬고, 밥을 챙겨 주고, 자주 들러서 친해져 보세요. 돌본 기록은 이 기기에 저장돼요.
              </p>
              <div className="hero-cta">
                <a href="#cats" className="btn btn-fill">
                  고양이 만나러 가기
                </a>
                <span className="total">{`지금까지 ${totalPets}번 쓰다듬었어요`}</span>
              </div>
            </div>
            <div className="hero-cats" aria-hidden="true">
              <PixelCat color="orange" />
              <PixelCat color="black" />
            </div>
          </div>
        </section>

        <section id="cats" className="section">
          <div className="container">
            <h2 className="section-title">우리 고양이</h2>
            <p className="section-desc">고양이를 누르거나 쓰다듬기 버튼을 눌러 보세요.</p>
            <div className="cat-grid">
              {CATS.map((cat, i) => (
                <CatCard
                  key={cat.id}
                  cat={cat}
                  state={cats[cat.id] ?? freshCats()[cat.id]}
                  now={now}
                  delay={i * 800}
                  onPet={() => petCat(cat.id)}
                  onFeed={() => feedCat(cat.id)}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="log" className="section section-muted">
          <div className="container">
            <h2 className="section-title">돌봄 기록</h2>
            <p className="section-desc">{`최근 ${MAX_LOG}개까지 보여요.`}</p>

            <div className="chips" role="group" aria-label="고양이별 보기">
              {[{ id: 'all', name: '전체' }, ...CATS].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={filter === c.id ? 'chip active' : 'chip'}
                  aria-pressed={filter === c.id}
                  onClick={() => setFilter(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {shownLog.length === 0 ? (
              <p className="empty">아직 기록이 없어요. 고양이에게 인사해 보세요!</p>
            ) : (
              <ul className="log-list">
                {shownLog.map((l) => (
                  <li key={l.id}>
                    <span className="log-icon" aria-hidden="true">
                      {l.action === 'feed' ? '🍚' : '✋'}
                    </span>
                    <span className="log-text">
                      {`${nameOf(l.catId)} ${l.action === 'feed' ? '밥 주기' : '쓰다듬기'}`}
                    </span>
                    <time dateTime={new Date(l.at).toISOString()}>{formatTime(l.at)}</time>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section id="guide" className="section">
          <div className="container">
            <h2 className="section-title">키우는 방법</h2>
            <ol className="guide">
              <li>
                <strong>쓰다듬기</strong>
                <p>쓰다듬을 때마다 횟수가 올라가요. 10번마다 친밀도 레벨이 올라요.</p>
              </li>
              <li>
                <strong>밥 주기</strong>
                <p>
                  배부름은 5칸이고 Lv.1에서는 20분마다 1칸씩 줄어요. 레벨이 오를수록 더 많이 먹어서 빨리
                  배고파져요(최소 5분).
                </p>
              </li>
              <li>
                <strong>기록 저장</strong>
                <p>돌본 내용은 이 브라우저에 저장돼서 다시 와도 그대로예요.</p>
              </li>
            </ol>
            <button type="button" className="btn btn-ghost" onClick={reset}>
              처음부터 다시 키우기
            </button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>픽셀 고양이 · 치즈와 까망이가 기다리고 있어요</p>
        </div>
      </footer>
    </>
  )
}

export default App
