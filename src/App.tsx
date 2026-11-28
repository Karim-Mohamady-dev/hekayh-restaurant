import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  BookOpenText,
  CalendarBlank,
  Check,
  Clock,
  Flame,
  Globe,
  Leaf,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Star,
  Trash,
  Users,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

/* ---------------------------------- data ---------------------------------- */

type Cat = 'starters' | 'mains' | 'desserts' | 'drinks'
type Tag = 'veg' | 'spicy' | 'chef'

const DISHES: { id: string; cat: Cat; price: number; tags: Tag[] }[] = [
  { id: 'hummus', cat: 'starters', price: 7, tags: ['veg'] },
  { id: 'foul', cat: 'starters', price: 6, tags: ['veg', 'spicy'] },
  { id: 'fattoush', cat: 'starters', price: 8, tags: ['veg'] },
  { id: 'sambousek', cat: 'starters', price: 7, tags: ['veg'] },
  { id: 'molokhia', cat: 'mains', price: 16, tags: ['chef'] },
  { id: 'kabsa', cat: 'mains', price: 18, tags: ['chef'] },
  { id: 'tagine', cat: 'mains', price: 19, tags: ['chef', 'spicy'] },
  { id: 'koshari', cat: 'mains', price: 14, tags: ['veg', 'spicy'] },
  { id: 'kunafa', cat: 'desserts', price: 8, tags: ['chef'] },
  { id: 'ummAli', cat: 'desserts', price: 7, tags: ['veg'] },
  { id: 'basbousa', cat: 'desserts', price: 6, tags: ['veg'] },
  { id: 'mintTea', cat: 'drinks', price: 4, tags: ['veg'] },
  { id: 'karkadeh', cat: 'drinks', price: 5, tags: ['veg'] },
  { id: 'mango', cat: 'drinks', price: 6, tags: ['veg'] },
]

const CATS: Cat[] = ['starters', 'mains', 'desserts', 'drinks']
const CAT_COLOR: Record<Cat, string> = {
  starters: '#65a30d',
  mains: '#c2410c',
  desserts: '#b45309',
  drinks: '#0e7490',
}

const SIGNATURE = ['molokhia', 'tagine', 'kunafa', 'koshari'] as const
type SigId = (typeof SIGNATURE)[number]

const TIME_SLOTS = ['12:00', '13:00', '14:00', '15:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00']

const CART_KEY = 'hekayh-restaurant-cart'
const RES_KEY = 'hekayh-restaurant-reservations'
const LANG_KEY = 'hekayh-restaurant-lang'

type Cart = Record<string, number>
type Reservation = { ref: string; name: string; phone: string; date: string; time: string; guests: number }

function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function makeRef(prefix: string): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return `${prefix}-${s}`
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/* ------------------------------ SVG dish art ------------------------------ */

function TagineArt({ size = 320 }: { size?: number }) {
  return (
    <svg viewBox="0 0 320 240" width={size} height={(size * 240) / 320} role="img" aria-label="Tagine">
      <ellipse cx="160" cy="212" rx="128" ry="14" fill="#451a03" opacity="0.12" />
      <ellipse cx="160" cy="206" rx="118" ry="12" fill="#92400e" />
      <ellipse cx="160" cy="202" rx="118" ry="12" fill="#b45309" />
      <ellipse cx="160" cy="200" rx="96" ry="9" fill="#fde68a" />
      {/* stew */}
      <ellipse cx="160" cy="198" rx="86" ry="8" fill="#c2410c" />
      <circle cx="120" cy="196" r="6" fill="#f59e0b" />
      <circle cx="160" cy="198" r="5" fill="#fbbf24" />
      <circle cx="198" cy="196" r="6" fill="#92400e" />
      <circle cx="140" cy="200" r="4" fill="#78350f" />
      <circle cx="182" cy="200" r="4" fill="#f59e0b" />
      {/* conical lid, lifted */}
      <g className="float-soft">
        <path d="M160 22 C 150 70, 108 108, 78 152 L 242 152 C 212 108, 170 70, 160 22 Z" fill="#b45309" />
        <path d="M160 22 C 152 70, 122 106, 96 146 L 224 146 C 198 106, 168 70, 160 22 Z" fill="#d97706" />
        <circle cx="160" cy="20" r="7" fill="#92400e" />
        <path d="M86 152 L 234 152 L 228 162 L 92 162 Z" fill="#92400e" />
      </g>
      {/* steam */}
      <path className="steam" d="M138 120 q -8 -14 0 -26 q 8 -12 0 -24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path className="steam-2" d="M162 116 q 8 -14 0 -26 q -8 -12 0 -24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path className="steam-3" d="M186 120 q -8 -14 0 -26 q 8 -12 0 -24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      {/* herbs */}
      <circle cx="70" cy="180" r="5" fill="#65a30d" />
      <circle cx="252" cy="176" r="5" fill="#65a30d" />
      <circle cx="60" cy="196" r="4" fill="#16a34a" />
      <circle cx="262" cy="194" r="4" fill="#16a34a" />
    </svg>
  )
}

function SigArt({ kind }: { kind: SigId }) {
  if (kind === 'molokhia')
    return (
      <svg viewBox="0 0 200 140" className="h-36 w-full" role="img" aria-label="Molokhia bowl">
        <ellipse cx="100" cy="118" rx="80" ry="9" fill="#451a03" opacity="0.12" />
        <path d="M28 62 h144 c0 34 -30 56 -72 56 s-72 -22 -72 -56z" fill="#92400e" />
        <ellipse cx="100" cy="62" rx="72" ry="12" fill="#fde68a" />
        <ellipse cx="100" cy="62" rx="64" ry="9" fill="#166534" />
        <path d="M60 58 q10 -8 20 0 q-10 6 -20 0z" fill="#22c55e" />
        <path d="M120 60 q10 -8 20 0 q-10 6 -20 0z" fill="#4ade80" />
        <circle cx="88" cy="62" r="4" fill="#fbbf24" />
        <circle cx="140" cy="58" r="3" fill="#fbbf24" />
        <path className="steam" d="M92 44 q-6 -10 0 -18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <path className="steam-2" d="M112 44 q6 -10 0 -18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </svg>
    )
  if (kind === 'tagine')
    return (
      <svg viewBox="0 0 200 140" className="h-36 w-full" role="img" aria-label="Tagine">
        <ellipse cx="100" cy="122" rx="76" ry="8" fill="#451a03" opacity="0.12" />
        <ellipse cx="100" cy="116" rx="70" ry="8" fill="#b45309" />
        <path d="M100 14 C 92 52, 58 78, 38 106 L 162 106 C 142 78, 108 52, 100 14 Z" fill="#c2410c" />
        <path d="M100 14 C 94 52, 70 76, 52 100 L 148 100 C 130 76, 106 52, 100 14 Z" fill="#ea580c" />
        <circle cx="100" cy="13" r="5" fill="#92400e" />
        <circle cx="72" cy="98" r="5" fill="#fbbf24" />
        <circle cx="122" cy="96" r="5" fill="#f59e0b" />
      </svg>
    )
  if (kind === 'kunafa')
    return (
      <svg viewBox="0 0 200 140" className="h-36 w-full" role="img" aria-label="Kunafa">
        <ellipse cx="100" cy="118" rx="78" ry="9" fill="#451a03" opacity="0.12" />
        <ellipse cx="100" cy="112" rx="74" ry="9" fill="#fde68a" />
        <ellipse cx="100" cy="108" rx="66" ry="8" fill="#f59e0b" />
        <g stroke="#d97706" strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M48 100 q 20 -8 40 0 q 20 8 40 0 q 16 -6 28 2" />
          <path d="M52 108 q 18 -8 38 0 q 20 8 38 0 q 14 -6 24 2" />
          <path d="M60 92 q 16 -8 34 0 q 18 8 34 0" />
        </g>
        <circle cx="80" cy="98" r="5" fill="#166534" />
        <circle cx="118" cy="104" r="5" fill="#15803d" />
        <circle cx="100" cy="92" r="4" fill="#22c55e" />
        <circle cx="140" cy="96" r="4" fill="#166534" />
        <path className="steam" d="M96 76 q-6 -10 0 -18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </svg>
    )
  return (
    <svg viewBox="0 0 200 140" className="h-36 w-full" role="img" aria-label="Koshari bowl">
      <ellipse cx="100" cy="118" rx="80" ry="9" fill="#451a03" opacity="0.12" />
      <path d="M28 60 h144 c0 36 -30 58 -72 58 s-72 -22 -72 -58z" fill="#78350f" />
      <rect x="34" y="58" width="132" height="10" rx="5" fill="#fde68a" />
      <rect x="38" y="68" width="124" height="10" rx="5" fill="#c2410c" />
      <rect x="44" y="78" width="112" height="10" rx="5" fill="#b45309" />
      <rect x="52" y="88" width="96" height="10" rx="5" fill="#f59e0b" />
      <circle cx="76" cy="56" r="6" fill="#92400e" />
      <circle cx="118" cy="54" r="6" fill="#92400e" />
      <circle cx="96" cy="58" r="5" fill="#78350f" />
      <path className="steam-2" d="M100 40 q-6 -10 0 -18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}

function PlateDot({ cat }: { cat: Cat }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0" role="img" aria-label="Dish plate">
      <circle cx="32" cy="32" r="30" fill="#fffbeb" stroke={CAT_COLOR[cat]} strokeWidth="2" />
      <circle cx="32" cy="32" r="20" fill="none" stroke={CAT_COLOR[cat]} strokeWidth="1.5" opacity="0.5" />
      <circle cx="32" cy="32" r="8" fill={CAT_COLOR[cat]} />
      <circle cx="32" cy="32" r="3" fill="#fdf6ec" />
    </svg>
  )
}

/* ------------------------------- count-up --------------------------------- */

function useCountUp(target: number, active: boolean, duration = 1300): number {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!active) return
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration)
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, target, duration])
  return v
}

/* ---------------------------------- app ----------------------------------- */

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const isAr = lang === 'ar'

  const [cat, setCat] = useState<Cat | 'all'>('all')
  const [cart, setCart] = useState<Cart>(() => loadJson<Cart>(CART_KEY, {}))
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [expandedSig, setExpandedSig] = useState<SigId | null>(null)
  const [reservations, setReservations] = useState<Reservation[]>(() => loadJson<Reservation[]>(RES_KEY, []))
  const [cancelNote, setCancelNote] = useState<string | null>(null)

  // reservation form
  const [rName, setRName] = useState('')
  const [rPhone, setRPhone] = useState('')
  const [rDate, setRDate] = useState('')
  const [rTime, setRTime] = useState('')
  const [rGuests, setRGuests] = useState(2)
  const [rErrors, setRErrors] = useState<Record<string, string>>({})
  const [rSuccess, setRSuccess] = useState<Reservation | null>(null)

  // checkout form
  const [coName, setCoName] = useState('')
  const [coPhone, setCoPhone] = useState('')
  const [coMethod, setCoMethod] = useState<'pickup' | 'delivery' | ''>('')
  const [coErrors, setCoErrors] = useState<Record<string, string>>({})
  const [coStep, setCoStep] = useState<'cart' | 'form' | 'done'>('cart')
  const [orderRef, setOrderRef] = useState('')

  // story stats visibility
  const storyRef = useRef<HTMLDivElement>(null)
  const [statsVisible, setStatsVisible] = useState(false)
  useEffect(() => {
    const el = storyRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setStatsVisible(true)
      },
      { threshold: 0.3 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const est = useCountUp(1987, statsVisible)
  const recipes = useCountUp(42, statsVisible)
  const generations = useCountUp(3, statsVisible)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = isAr ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang, isAr])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // ignore
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem(RES_KEY, JSON.stringify(reservations))
    } catch {
      // ignore
    }
  }, [reservations])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(id)
  }, [toast])

  const cartCount = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart])
  const subtotal = useMemo(
    () =>
      DISHES.reduce((sum, d) => sum + d.price * (cart[d.id] ?? 0), 0),
    [cart],
  )
  const visibleDishes = cat === 'all' ? DISHES : DISHES.filter((d) => d.cat === cat)

  const addToCart = (id: string) => {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }))
    setToast(t(`menu.items.${id}.name`))
  }
  const setQty = (id: string, qty: number) => {
    setCart((c) => {
      const next = { ...c }
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return next
    })
  }

  const validPhone = (p: string) => p.replace(/\D/g, '').length >= 7

  const submitReservation = () => {
    const errs: Record<string, string> = {}
    if (rName.trim().length < 2) errs.name = t('reserve.errors.name')
    if (!validPhone(rPhone)) errs.phone = t('reserve.errors.phone')
    if (!rDate) errs.date = t('reserve.errors.dateRequired')
    else if (rDate < todayStr()) errs.date = t('reserve.errors.datePast')
    if (!rTime) errs.time = t('reserve.errors.time')
    if (rGuests < 1 || rGuests > 12) errs.guests = t('reserve.errors.guests')
    setRErrors(errs)
    if (Object.keys(errs).length > 0) return
    const res: Reservation = {
      ref: makeRef('HK'),
      name: rName.trim(),
      phone: rPhone.trim(),
      date: rDate,
      time: rTime,
      guests: rGuests,
    }
    setReservations((rs) => [res, ...rs])
    setRSuccess(res)
    setRName('')
    setRPhone('')
    setRDate('')
    setRTime('')
    setRGuests(2)
  }

  const cancelReservation = (ref: string) => {
    setReservations((rs) => rs.filter((r) => r.ref !== ref))
    setCancelNote(t('reserve.cancelled'))
    setTimeout(() => setCancelNote(null), 2500)
  }

  const placeOrder = () => {
    const errs: Record<string, string> = {}
    if (coName.trim().length < 2) errs.name = t('cart.nameError')
    if (!validPhone(coPhone)) errs.phone = t('cart.phoneError')
    if (!coMethod) errs.method = t('cart.methodError')
    setCoErrors(errs)
    if (Object.keys(errs).length > 0) return
    setOrderRef(makeRef('HK'))
    setCoStep('done')
    setCart({})
  }

  const tagIcon = (tag: Tag) =>
    tag === 'veg' ? <Leaf size={13} weight="fill" /> : tag === 'spicy' ? <Flame size={13} weight="fill" /> : <Star size={13} weight="fill" />

  return (
    <div className="min-h-screen bg-[#fdf6ec] text-[#451a03]">
      {/* ------------------------------- header ------------------------------- */}
      <header className="sticky top-0 z-40 border-b border-amber-900/10 bg-[#fdf6ec]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b45309] text-[#fdf6ec]">
              <BookOpenText size={22} weight="fill" />
            </span>
            <span className="leading-none">
              <span className="font-display block text-xl font-bold tracking-wide">HEKAYH</span>
              <span className="font-arabic block text-lg font-bold text-[#c2410c]">حكاية</span>
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <a href="#story" className="hover:text-[#c2410c]">{t('nav.story')}</a>
            <a href="#menu" className="hover:text-[#c2410c]">{t('nav.menu')}</a>
            <a href="#signature" className="hover:text-[#c2410c]">{t('nav.signature')}</a>
            <a href="#reserve" className="hover:text-[#c2410c]">{t('nav.reserve')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(isAr ? 'en' : 'ar')}
              className="flex items-center gap-1.5 rounded-full border border-amber-900/25 px-3 py-1.5 text-sm font-bold hover:bg-amber-100"
            >
              <Globe size={16} />
              {t('common.language')}
            </button>
            <button
              onClick={() => {
                setDrawerOpen(true)
                setCoStep('cart')
              }}
              className="relative flex items-center gap-2 rounded-full bg-[#b45309] px-4 py-2 text-sm font-bold text-white hover:bg-[#92400e]"
              aria-label={t('nav.order')}
            >
              <ShoppingBag size={18} weight="fill" />
              <span className="hidden sm:inline">{t('nav.order')}</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c2410c] px-1 text-xs font-extrabold text-white ring-2 ring-[#fdf6ec]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* -------------------------------- hero -------------------------------- */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div className="fade-in">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold tracking-wide text-[#92400e]">
              <BookOpen size={14} weight="fill" />
              {t('hero.badge')}
            </p>
            <h1 className="font-display text-5xl font-bold leading-[1.05] md:text-6xl">
              {t('hero.titleA')}
              <br />
              <span className="italic text-[#c2410c]">{t('hero.titleB')}</span>
            </h1>
            <p className="font-arabic mt-3 text-2xl font-bold text-[#b45309]">كل طبق يحكي حكاية</p>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-[#78350f]">{t('hero.sub')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#menu" className="rounded-full bg-[#c2410c] px-6 py-3 font-bold text-white shadow-lg shadow-orange-900/20 hover:bg-[#9a3412]">
                {t('hero.ctaMenu')}
              </a>
              <a href="#reserve" className="rounded-full border-2 border-[#b45309] px-6 py-3 font-bold text-[#b45309] hover:bg-amber-100">
                {t('hero.ctaReserve')}
              </a>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div className="rounded-[2rem] bg-gradient-to-b from-amber-100 to-orange-100 p-6 shadow-xl shadow-amber-900/10 ring-1 ring-amber-900/10">
              <TagineArt size={340} />
            </div>
            <p className="mt-4 text-sm font-semibold text-[#92400e]">{t('hero.plateLabel')}</p>
          </div>
        </section>

        {/* ------------------------------- story -------------------------------- */}
        <section id="story" ref={storyRef} className="border-y border-amber-900/10 bg-[#fffbeb]">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#c2410c]">{t('nav.story')}</p>
            <h2 className="font-display mt-2 text-4xl font-bold">{t('story.title')}</h2>
            <p className="mt-2 max-w-2xl text-lg text-[#78350f]">{t('story.sub')}</p>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="space-y-4 text-lg leading-relaxed text-[#78350f]">
                <p>{t('story.p1')}</p>
                <p>{t('story.p2')}</p>
                <p>{t('story.p3')}</p>
              </div>
              <div className="grid grid-cols-3 gap-4 self-start">
                <div className="rounded-2xl bg-[#fdf6ec] p-5 text-center ring-1 ring-amber-900/10">
                  <p className="font-display text-3xl font-bold text-[#c2410c] md:text-4xl">{est}</p>
                  <p className="mt-1 text-sm font-semibold">{t('story.stats.est.label')}</p>
                </div>
                <div className="rounded-2xl bg-[#fdf6ec] p-5 text-center ring-1 ring-amber-900/10">
                  <p className="font-display text-3xl font-bold text-[#c2410c] md:text-4xl">{recipes}</p>
                  <p className="mt-1 text-sm font-semibold">{t('story.stats.recipes.label')}</p>
                </div>
                <div className="rounded-2xl bg-[#fdf6ec] p-5 text-center ring-1 ring-amber-900/10">
                  <p className="font-display text-3xl font-bold text-[#c2410c] md:text-4xl">{generations}</p>
                  <p className="mt-1 text-sm font-semibold">{t('story.stats.generations.label')}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------- menu -------------------------------- */}
        <section id="menu" className="mx-auto max-w-6xl px-4 py-16">
          <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#c2410c]">{t('nav.menu')}</p>
          <h2 className="font-display mt-2 text-4xl font-bold">{t('menu.title')}</h2>
          <p className="mt-2 max-w-2xl text-lg text-[#78350f]">{t('menu.sub')}</p>

          <div className="mt-8 flex flex-wrap gap-2">
            {(['all', ...CATS] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-sm font-bold ${
                  cat === c ? 'bg-[#b45309] text-white shadow' : 'bg-white text-[#78350f] ring-1 ring-amber-900/15 hover:bg-amber-100'
                }`}
              >
                {c === 'all' ? (isAr ? 'كل الأطباق' : 'All dishes') : t(`menu.cats.${c}`)}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDishes.map((d) => (
              <article key={d.id} className="flex gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-amber-900/10">
                <PlateDot cat={d.cat} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-bold leading-snug">{t(`menu.items.${d.id}.name`)}</h3>
                    <span className="font-display shrink-0 text-lg font-bold text-[#c2410c]">${d.price}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#78350f]">{t(`menu.items.${d.id}.desc`)}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {d.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-[#92400e]">
                        {tagIcon(tag)}
                        {t(`menu.tags.${tag}`)}
                      </span>
                    ))}
                    <button
                      onClick={() => addToCart(d.id)}
                      className="ms-auto inline-flex items-center gap-1 rounded-full bg-[#b45309] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#92400e]"
                    >
                      <Plus size={14} weight="bold" />
                      {t('menu.add')}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------------------- signature dishes ---------------------------- */}
        <section id="signature" className="border-y border-amber-900/10 bg-[#fffbeb]">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#c2410c]">{t('nav.signature')}</p>
            <h2 className="font-display mt-2 text-4xl font-bold">{t('signature.title')}</h2>
            <p className="mt-2 max-w-2xl text-lg text-[#78350f]">{t('signature.sub')}</p>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {SIGNATURE.map((id) => {
                const open = expandedSig === id
                return (
                  <article key={id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-amber-900/10">
                    <div className="bg-gradient-to-b from-amber-50 to-orange-50 px-6 pt-5">
                      <SigArt kind={id} />
                    </div>
                    <div className="p-6">
                      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#c2410c]">
                        {t(`signature.dishes.${id}.tagline`)}
                      </p>
                      <h3 className="font-display mt-1 text-2xl font-bold">{t(`signature.dishes.${id}.name`)}</h3>
                      <p className="mt-2 leading-relaxed text-[#78350f]">{t(`signature.dishes.${id}.short`)}</p>
                      {open && <p className="fade-in mt-3 leading-relaxed text-[#78350f]">{t(`signature.dishes.${id}.full`)}</p>}
                      <button
                        onClick={() => setExpandedSig(open ? null : id)}
                        className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#b45309] px-4 py-2 text-sm font-bold text-[#b45309] hover:bg-amber-100"
                      >
                        <BookOpen size={16} />
                        {open ? t('signature.hideStory') : t('signature.readStory')}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* ----------------------------- reservation ----------------------------- */}
        <section id="reserve" className="mx-auto max-w-6xl px-4 py-16">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#c2410c]">{t('nav.reserve')}</p>
              <h2 className="font-display mt-2 text-4xl font-bold">{t('reserve.title')}</h2>
              <p className="mt-2 max-w-lg text-lg text-[#78350f]">{t('reserve.sub')}</p>

              {rSuccess && (
                <div className="pop-in mt-6 rounded-2xl bg-green-50 p-5 ring-1 ring-green-600/30">
                  <p className="flex items-center gap-2 font-bold text-green-800">
                    <Check size={20} weight="bold" />
                    {t('reserve.success')}
                  </p>
                  <p className="mt-2 text-sm text-green-900">
                    {t('reserve.refLabel')}: <span className="font-mono font-bold">{rSuccess.ref}</span> · {rSuccess.name} · {rSuccess.date} · {rSuccess.time} · {rSuccess.guests}{' '}
                    {isAr ? 'ضيوف' : 'guests'}
                  </p>
                </div>
              )}

              <form
                className="mt-6 space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-amber-900/10"
                onSubmit={(e) => {
                  e.preventDefault()
                  submitReservation()
                }}
              >
                <div>
                  <label className="mb-1 flex items-center gap-2 text-sm font-bold" htmlFor="r-name">
                    <Users size={16} /> {t('reserve.name')}
                  </label>
                  <input
                    id="r-name"
                    value={rName}
                    onChange={(e) => setRName(e.target.value)}
                    className="w-full rounded-xl border border-amber-900/25 bg-[#fdf6ec] px-3 py-2.5 outline-none focus:border-[#b45309] focus:ring-2 focus:ring-amber-500/30"
                    placeholder={isAr ? 'مثال: سارة أحمد' : 'e.g. Sara Ahmed'}
                  />
                  {rErrors.name && <p className="mt-1 text-sm font-semibold text-red-700">{rErrors.name}</p>}
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-2 text-sm font-bold" htmlFor="r-phone">
                    <Phone size={16} /> {t('reserve.phone')}
                  </label>
                  <input
                    id="r-phone"
                    value={rPhone}
                    onChange={(e) => setRPhone(e.target.value)}
                    inputMode="tel"
                    className="w-full rounded-xl border border-amber-900/25 bg-[#fdf6ec] px-3 py-2.5 outline-none focus:border-[#b45309] focus:ring-2 focus:ring-amber-500/30"
                    placeholder="+20 100 000 0000"
                    dir="ltr"
                  />
                  {rErrors.phone && <p className="mt-1 text-sm font-semibold text-red-700">{rErrors.phone}</p>}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 flex items-center gap-2 text-sm font-bold" htmlFor="r-date">
                      <CalendarBlank size={16} /> {t('reserve.date')}
                    </label>
                    <input
                      id="r-date"
                      type="date"
                      min={todayStr()}
                      value={rDate}
                      onChange={(e) => setRDate(e.target.value)}
                      className="w-full rounded-xl border border-amber-900/25 bg-[#fdf6ec] px-3 py-2.5 outline-none focus:border-[#b45309] focus:ring-2 focus:ring-amber-500/30"
                    />
                    {rErrors.date && <p className="mt-1 text-sm font-semibold text-red-700">{rErrors.date}</p>}
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-2 text-sm font-bold" htmlFor="r-guests">
                      <Users size={16} /> {t('reserve.guests')}
                    </label>
                    <input
                      id="r-guests"
                      type="number"
                      min={1}
                      max={12}
                      value={rGuests}
                      onChange={(e) => setRGuests(Number(e.target.value))}
                      className="w-full rounded-xl border border-amber-900/25 bg-[#fdf6ec] px-3 py-2.5 outline-none focus:border-[#b45309] focus:ring-2 focus:ring-amber-500/30"
                    />
                    {rErrors.guests && <p className="mt-1 text-sm font-semibold text-red-700">{rErrors.guests}</p>}
                  </div>
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-bold" htmlFor="r-time">
                    <Clock size={16} /> {t('reserve.time')}
                  </label>
                  <div className="flex flex-wrap gap-2" role="group" aria-label={t('reserve.time')}>
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setRTime(slot)}
                        className={`rounded-full px-3.5 py-2 text-sm font-bold ${
                          rTime === slot ? 'bg-[#b45309] text-white' : 'bg-[#fdf6ec] text-[#78350f] ring-1 ring-amber-900/20 hover:bg-amber-100'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                  {rErrors.time && <p className="mt-1 text-sm font-semibold text-red-700">{rErrors.time}</p>}
                </div>
                <button type="submit" className="w-full rounded-full bg-[#c2410c] py-3 font-bold text-white hover:bg-[#9a3412]">
                  {t('reserve.submit')}
                </button>
              </form>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold">{t('reserve.myTitle')}</h3>
              {cancelNote && <p className="mt-2 text-sm font-semibold text-green-800">{cancelNote}</p>}
              {reservations.length === 0 ? (
                <p className="mt-3 rounded-2xl bg-white p-5 text-[#78350f] ring-1 ring-amber-900/10">{t('reserve.empty')}</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {reservations.map((r) => (
                    <li key={r.ref} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-900/10">
                      <div>
                        <p className="font-bold">
                          {r.name} · <span className="font-mono text-sm text-[#c2410c]">{r.ref}</span>
                        </p>
                        <p className="text-sm text-[#78350f]">
                          {r.date} · {r.time} · {r.guests} {isAr ? 'ضيوف' : 'guests'} · {r.phone}
                        </p>
                      </div>
                      <button
                        onClick={() => cancelReservation(r.ref)}
                        className="shrink-0 rounded-full border border-red-700/40 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                      >
                        {t('reserve.cancel')}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* -------------------------------- footer -------------------------------- */}
      <footer className="bg-[#451a03] text-amber-100">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-bold text-white">HEKAYH <span className="font-arabic text-[#fbbf24]">حكاية</span></p>
            <p className="mt-2 leading-relaxed">{t('footer.tagline')}</p>
          </div>
          <div>
            <p className="font-bold text-white">{t('footer.hoursTitle')}</p>
            <p className="mt-2 flex items-start gap-2 leading-relaxed">
              <Clock size={18} className="mt-0.5 shrink-0" /> {t('footer.hours')}
            </p>
          </div>
          <div>
            <p className="font-bold text-white">{t('footer.contactTitle')}</p>
            <p className="mt-2 flex items-start gap-2 leading-relaxed">
              <MapPin size={18} className="mt-0.5 shrink-0" /> {t('footer.address')}
            </p>
            <p className="mt-2 flex items-center gap-2" dir="ltr">
              <Phone size={18} className="shrink-0" /> +20 100 000 0000
            </p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm">
            <p>{t('footer.rights')}</p>
            <p className="text-amber-200/80">{t('footer.demo')}</p>
          </div>
        </div>
      </footer>

      {/* ------------------------------ order drawer ------------------------------ */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <button aria-label={t('common.close')} className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <aside className="drawer-in absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-[#fdf6ec] shadow-2xl">
            <div className="flex items-center justify-between border-b border-amber-900/10 px-5 py-4">
              <h2 className="font-display text-2xl font-bold">{t('cart.title')}</h2>
              <button onClick={() => setDrawerOpen(false)} aria-label={t('common.close')} className="rounded-full p-2 hover:bg-amber-100">
                <X size={20} weight="bold" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {coStep === 'done' ? (
                <div className="pop-in rounded-2xl bg-green-50 p-6 text-center ring-1 ring-green-600/30">
                  <p className="flex items-center justify-center gap-2 text-xl font-bold text-green-800">
                    <Check size={24} weight="bold" /> {t('cart.confirmTitle')}
                  </p>
                  <p className="mt-3 text-[#78350f]">{t('cart.confirmBody')}</p>
                  <p className="mt-4 text-sm">
                    {t('cart.orderNumber')}: <span className="font-mono text-base font-bold text-[#c2410c]">{orderRef}</span>
                  </p>
                  <button
                    onClick={() => {
                      setDrawerOpen(false)
                      setCoStep('cart')
                    }}
                    className="mt-5 rounded-full bg-[#b45309] px-5 py-2.5 font-bold text-white hover:bg-[#92400e]"
                  >
                    {t('cart.continue')}
                  </button>
                </div>
              ) : cartCount === 0 ? (
                <div className="py-10 text-center">
                  <ShoppingBag size={44} className="mx-auto text-amber-900/30" />
                  <p className="mt-3 font-bold">{t('cart.empty')}</p>
                  <p className="mt-1 text-sm text-[#78350f]">{t('cart.emptyHint')}</p>
                  <button
                    onClick={() => setDrawerOpen(false)}
                    className="mt-5 rounded-full bg-[#b45309] px-5 py-2.5 font-bold text-white hover:bg-[#92400e]"
                  >
                    {t('cart.continue')}
                  </button>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {DISHES.filter((d) => cart[d.id]).map((d) => (
                      <li key={d.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-amber-900/10">
                        <PlateDot cat={d.cat} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{t(`menu.items.${d.id}.name`)}</p>
                          <p className="text-sm text-[#78350f]">${d.price}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => setQty(d.id, (cart[d.id] ?? 0) - 1)} aria-label={t('cart.qty')} className="rounded-full p-1.5 hover:bg-amber-100">
                            <Minus size={15} weight="bold" />
                          </button>
                          <span className="w-6 text-center font-bold">{cart[d.id]}</span>
                          <button onClick={() => setQty(d.id, (cart[d.id] ?? 0) + 1)} aria-label={t('cart.qty')} className="rounded-full p-1.5 hover:bg-amber-100">
                            <Plus size={15} weight="bold" />
                          </button>
                        </div>
                        <button onClick={() => setQty(d.id, 0)} aria-label={t('cart.remove')} className="rounded-full p-1.5 text-red-700 hover:bg-red-50">
                          <Trash size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex items-center justify-between border-t border-amber-900/10 pt-4">
                    <span className="font-bold">{t('cart.subtotal')}</span>
                    <span className="font-display text-xl font-bold text-[#c2410c]">${subtotal}</span>
                  </div>
                  {coStep === 'cart' ? (
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => setCart({})}
                        className="rounded-full border border-amber-900/25 px-4 py-2.5 text-sm font-bold hover:bg-amber-100"
                      >
                        {t('cart.clear')}
                      </button>
                      <button onClick={() => setCoStep('form')} className="flex-1 rounded-full bg-[#c2410c] py-2.5 font-bold text-white hover:bg-[#9a3412]">
                        {t('cart.checkout')}
                      </button>
                    </div>
                  ) : (
                    <form
                      className="mt-4 space-y-3 rounded-2xl bg-white p-4 ring-1 ring-amber-900/10"
                      onSubmit={(e) => {
                        e.preventDefault()
                        placeOrder()
                      }}
                    >
                      <div>
                        <label className="mb-1 block text-sm font-bold" htmlFor="co-name">{t('cart.name')}</label>
                        <input
                          id="co-name"
                          value={coName}
                          onChange={(e) => setCoName(e.target.value)}
                          className="w-full rounded-xl border border-amber-900/25 bg-[#fdf6ec] px-3 py-2.5 outline-none focus:border-[#b45309]"
                        />
                        {coErrors.name && <p className="mt-1 text-sm font-semibold text-red-700">{coErrors.name}</p>}
                      </div>
                      <div>
                        <label className="mb-1 block text-sm font-bold" htmlFor="co-phone">{t('cart.phone')}</label>
                        <input
                          id="co-phone"
                          value={coPhone}
                          onChange={(e) => setCoPhone(e.target.value)}
                          inputMode="tel"
                          className="w-full rounded-xl border border-amber-900/25 bg-[#fdf6ec] px-3 py-2.5 outline-none focus:border-[#b45309]"
                          dir="ltr"
                        />
                        {coErrors.phone && <p className="mt-1 text-sm font-semibold text-red-700">{coErrors.phone}</p>}
                      </div>
                      <div>
                        <p className="mb-1 text-sm font-bold">{t('cart.method')}</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setCoMethod('pickup')}
                            className={`flex-1 rounded-full py-2 text-sm font-bold ${coMethod === 'pickup' ? 'bg-[#b45309] text-white' : 'bg-[#fdf6ec] ring-1 ring-amber-900/20'}`}
                          >
                            {t('cart.methodPickup')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setCoMethod('delivery')}
                            className={`flex-1 rounded-full py-2 text-sm font-bold ${coMethod === 'delivery' ? 'bg-[#b45309] text-white' : 'bg-[#fdf6ec] ring-1 ring-amber-900/20'}`}
                          >
                            {t('cart.methodDelivery')}
                          </button>
                        </div>
                        {coErrors.method && <p className="mt-1 text-sm font-semibold text-red-700">{coErrors.method}</p>}
                      </div>
                      <p className="text-xs leading-relaxed text-[#78350f]">{t('cart.demoNote')}</p>
                      <div className="flex items-center justify-between border-t border-amber-900/10 pt-3">
                        <span className="font-bold">{t('cart.total')}</span>
                        <span className="font-display text-xl font-bold text-[#c2410c]">${subtotal}</span>
                      </div>
                      <button type="submit" className="w-full rounded-full bg-[#c2410c] py-3 font-bold text-white hover:bg-[#9a3412]">
                        {t('cart.placeOrder')}
                      </button>
                      <button type="button" onClick={() => setCoStep('cart')} className="w-full text-center text-sm font-bold text-[#78350f] hover:underline">
                        {t('cart.continue')}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* -------------------------------- toast -------------------------------- */}
      {toast && (
        <div className="pop-in fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#451a03] px-5 py-2.5 text-sm font-bold text-amber-100 shadow-xl">
          {t('cart.added')}: {toast}
        </div>
      )}
    </div>
  )
}
