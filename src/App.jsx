import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  Download,
  Handshake,
  LayoutDashboard,
  Mail,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react'

const customerColors = [
  'bg-violet-500/15 text-violet-300',
  'bg-sky-500/15 text-sky-300',
  'bg-rose-500/15 text-rose-300',
  'bg-amber-500/15 text-amber-300',
  'bg-emerald-500/15 text-emerald-300',
]

function toCustomerView(customer) {
  const initials = customer.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase()

  return {
    ...customer,
    initials,
    color: customerColors[(customer.id - 1) % customerColors.length],
  }
}

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Mijozlar', icon: UsersRound },
  { label: 'Bitimlar', icon: Handshake },
  { label: 'Sozlamalar', icon: Settings },
]

const stats = [
  {
    title: 'Jami mijozlar',
    value: '1 284',
    change: '+12,8%',
    note: 'o‘tgan oyga nisbatan',
    icon: UsersRound,
    iconStyle: 'bg-violet-500/15 text-violet-300',
    positive: true,
  },
  {
    title: 'Faol bitimlar',
    value: '56',
    change: '+8,2%',
    note: 'o‘tgan oyga nisbatan',
    icon: Handshake,
    iconStyle: 'bg-sky-500/15 text-sky-300',
    positive: true,
  },
  {
    title: 'Umumiy daromad',
    value: '248,6 mln',
    change: '+18,4%',
    note: 'o‘tgan oyga nisbatan',
    icon: WalletCards,
    iconStyle: 'bg-emerald-500/15 text-emerald-300',
    positive: true,
  },
  {
    title: 'Kutilayotgan bitimlar',
    value: '12',
    change: '-2,4%',
    note: 'o‘tgan oyga nisbatan',
    icon: CalendarDays,
    iconStyle: 'bg-amber-500/15 text-amber-300',
    positive: false,
  },
]

const statusStyles = {
  Faol: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/20',
  Muzokarada: 'bg-sky-400/10 text-sky-300 ring-sky-400/20',
  Kutilmoqda: 'bg-amber-400/10 text-amber-300 ring-amber-400/20',
}

function App() {
  const [customers, setCustomers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [activePage, setActivePage] = useState('Dashboard')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadCustomers() {
      try {
        const response = await fetch('/api/customers', { signal: controller.signal })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Mijozlarni yuklab bo‘lmadi.')
        setCustomers(result.customers.map(toCustomerView))
      } catch (error) {
        if (error.name !== 'AbortError') setLoadError(error.message)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadCustomers()
    return () => controller.abort()
  }, [])

  const filteredCustomers = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    if (!normalizedQuery) return customers

    return customers.filter((customer) =>
      [customer.name, customer.company, customer.email, customer.status]
        .join(' ')
        .toLocaleLowerCase()
        .includes(normalizedQuery),
    )
  }, [customers, query])

  async function addCustomer(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const customer = Object.fromEntries(
      ['name', 'company', 'email', 'phone', 'status'].map((field) => [
        field,
        String(formData.get(field) || '').trim(),
      ]),
    )

    setFormError('')
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customer),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Mijozni saqlab bo‘lmadi.')

      setCustomers((currentCustomers) => [toCustomerView(result.customer), ...currentCustomers])
      setQuery('')
      setSavedMessage(`${result.customer.name} mijozlar ro‘yxatiga qo‘shildi`)
      setIsModalOpen(false)
      window.setTimeout(() => setSavedMessage(''), 3500)
    } catch (error) {
      setFormError(error.message || 'Server bilan bog‘lanib bo‘lmadi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function openModal() {
    setSavedMessage('')
    setFormError('')
    setIsModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100">
      <div className="flex min-h-screen">
        <aside className="hidden w-[260px] shrink-0 flex-col border-r border-white/[0.06] bg-[#0e1016] px-5 py-6 lg:flex">
          <a href="#" className="mb-10 flex items-center gap-3 px-2" aria-label="Nexus CRM bosh sahifasi">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-500/20">
              <Sparkles size={20} />
            </span>
            <span>
              <span className="block text-lg font-semibold tracking-tight text-white">nexus</span>
              <span className="block text-[11px] font-medium tracking-[0.18em] text-slate-500">MIJOZLAR BILAN ISH</span>
            </span>
          </a>

          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">Menyu</p>
          <nav className="space-y-1" aria-label="Asosiy menyu">
            {navigation.map(({ label, icon: Icon }) => {
              const isActive = activePage === label
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActivePage(label)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                    isActive
                      ? 'bg-violet-500/10 text-violet-300'
                      : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-200'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-violet-300' : 'text-slate-500 group-hover:text-slate-300'} />
                  {label}
                  {label === 'Bitimlar' && (
                    <span className="ml-auto rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-slate-400">12</span>
                  )}
                </button>
              )
            })}
          </nav>

          <div className="mt-auto rounded-2xl border border-violet-400/10 bg-gradient-to-br from-violet-500/[0.12] to-indigo-500/[0.04] p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <Sparkles size={17} />
            </div>
            <p className="text-sm font-semibold text-slate-200">Nexus Pro</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">Biznesingizni yangi bosqichga olib chiqing.</p>
            <button type="button" className="mt-4 text-xs font-semibold text-violet-300 hover:text-violet-200">
              Batafsil ma’lumot <span aria-hidden="true">→</span>
            </button>
          </div>

          <button type="button" className="mt-5 flex items-center gap-3 rounded-xl p-2 text-left hover:bg-white/[0.04]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-400 to-violet-600 text-xs font-bold text-white">AK</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-slate-200">Aziz Karimov</span>
              <span className="block text-xs text-slate-500">Administrator</span>
            </span>
            <ChevronDown size={16} className="text-slate-500" />
          </button>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#0b0d12]/90 px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-10">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Xush kelibsiz, Aziz 👋</p>
                <h1 className="mt-1 truncate text-xl font-semibold tracking-tight text-white sm:text-2xl">{activePage}</h1>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <label className="relative hidden w-56 md:block xl:w-72">
                  <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Mijozlarni qidirish..."
                    className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pl-10 pr-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-violet-400/40 focus:bg-white/[0.05]"
                    aria-label="Mijozlarni qidirish"
                  />
                </label>
                <button type="button" aria-label="Bildirishnomalar" className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 transition hover:bg-white/[0.07] hover:text-white">
                  <Bell size={17} />
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-violet-400 ring-2 ring-[#0b0d12]" />
                </button>
                <button
                  type="button"
                  onClick={openModal}
                  className="flex h-10 items-center gap-2 rounded-xl bg-violet-500 px-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/15 transition hover:bg-violet-400 sm:px-4"
                >
                  <Plus size={17} />
                  <span className="hidden sm:inline">Yangi mijoz</span>
                  <span className="sm:hidden">Yangi</span>
                </button>
              </div>
            </div>
            <label className="relative mt-3 block md:hidden">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Mijozlarni qidirish..."
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pl-10 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-400/40"
                aria-label="Mijozlarni qidirish"
              />
            </label>
            <nav className="mt-3 flex gap-1 overflow-x-auto border-t border-white/[0.06] pt-3 lg:hidden" aria-label="Asosiy menyu">
              {navigation.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActivePage(label)}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                    activePage === label ? 'bg-violet-500/10 text-violet-300' : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-200'
                  }`}
                >
                  <Icon size={15} /> {label}
                </button>
              ))}
            </nav>
          </header>

          <div className="mx-auto max-w-[1440px] space-y-7 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm text-slate-500">Shanba, 18-may, 2024</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-[28px]">Biznesingiz ko‘rsatkichlari</h2>
                <p className="mt-1.5 text-sm text-slate-500">Bugungi faoliyatingiz haqida qisqacha ma’lumot.</p>
              </div>
              <button type="button" className="flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] sm:self-auto">
                <CalendarDays size={16} className="text-slate-500" />
                Oxirgi 30 kun
                <ChevronDown size={15} className="text-slate-500" />
              </button>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Asosiy statistika">
              {stats.map(({ title, value, change, note, icon: Icon, iconStyle, positive }) => {
                const TrendIcon = positive ? ArrowUpRight : ArrowDownRight
                return (
                  <article key={title} className="rounded-2xl border border-white/[0.07] bg-[#11141b] p-5 transition hover:border-white/[0.12]">
                    <div className="flex items-start justify-between">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconStyle}`}>
                        <Icon size={19} />
                      </div>
                      <button type="button" aria-label={`${title} bo‘yicha amallar`} className="rounded-lg p-1.5 text-slate-600 hover:bg-white/[0.06] hover:text-slate-300">
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                    <p className="mt-5 text-sm font-medium text-slate-500">{title}</p>
                    <div className="mt-1.5 flex flex-wrap items-end justify-between gap-2">
                      <p className="text-[26px] font-semibold tracking-tight text-white">
                        {title === 'Jami mijozlar' ? customers.length.toLocaleString('uz-UZ') : value}
                      </p>
                      <span className={`mb-1 inline-flex items-center gap-0.5 rounded-md px-1.5 py-1 text-xs font-semibold ${positive ? 'bg-emerald-400/10 text-emerald-300' : 'bg-rose-400/10 text-rose-300'}`}>
                        <TrendIcon size={13} /> {change}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{note}</p>
                  </article>
                )
              })}
            </section>

            <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11141b]">
              <div className="flex flex-col justify-between gap-4 border-b border-white/[0.06] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-base font-semibold text-white">So‘nggi mijozlar</h2>
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs font-medium text-slate-400">{filteredCustomers.length}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Mijozlaringiz bilan aloqalarni boshqaring.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] px-3 text-xs font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-slate-200">
                    <SlidersHorizontal size={14} /> Filtr
                  </button>
                  <button type="button" className="flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] px-3 text-xs font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-slate-200">
                    <Download size={14} /> Eksport
                  </button>
                </div>
              </div>

              {loadError && (
                <div role="alert" className="m-5 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-sm text-rose-200">
                  Serverdan mijozlarni olib bo‘lmadi: {loadError}
                  <p className="mt-1 text-xs text-rose-200/70">Backendni `npm run dev:all` buyrug‘i bilan ishga tushiring.</p>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.05] text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                      <th className="px-6 py-3.5 font-semibold">Mijoz</th>
                      <th className="px-4 py-3.5 font-semibold">Holati</th>
                      <th className="px-4 py-3.5 font-semibold">Qo‘shilgan sana</th>
                      <th className="px-4 py-3.5 font-semibold">Bitim qiymati</th>
                      <th className="px-4 py-3.5 text-right font-semibold">Amallar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.045]">
                    {isLoading && (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center text-sm text-slate-500">Mijozlar yuklanmoqda...</td>
                      </tr>
                    )}
                    {filteredCustomers.map((customer) => (
                      <tr key={customer.id} className="group transition hover:bg-white/[0.025]">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${customer.color}`}>{customer.initials}</span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-slate-200">{customer.name}</span>
                              <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                                <Building2 size={12} /> {customer.company}
                                <span className="mx-0.5 text-slate-700">·</span>
                                <Mail size={12} /> {customer.email}
                              </span>
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyles[customer.status] || statusStyles.Faol}`}>
                            <span className="h-1.5 w-1.5 rounded-full bg-current" /> {customer.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-500">{customer.date}</td>
                        <td className="px-4 py-4 text-xs font-medium text-slate-300">{customer.value}</td>
                        <td className="px-4 py-4 text-right">
                          <button type="button" aria-label={`${customer.name} uchun amallar`} className="rounded-lg p-2 text-slate-600 transition hover:bg-white/[0.07] hover:text-slate-300">
                            <MoreHorizontal size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!isLoading && !loadError && filteredCustomers.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center">
                          <Search size={22} className="mx-auto text-slate-600" />
                          <p className="mt-3 text-sm font-medium text-slate-300">Mijoz topilmadi</p>
                          <p className="mt-1 text-xs text-slate-600">Boshqa so‘z bilan qidirib ko‘ring.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <p className="text-xs text-slate-600">Jami <span className="font-medium text-slate-400">{filteredCustomers.length}</span> ta mijoz ko‘rsatilmoqda</p>
                <div className="flex items-center gap-1">
                  <button type="button" disabled className="rounded-lg border border-white/[0.07] px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed">Oldingi</button>
                  <button type="button" className="rounded-lg bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-300">1</button>
                  <button type="button" className="rounded-lg px-3 py-1.5 text-xs text-slate-500 hover:bg-white/[0.05]">2</button>
                  <button type="button" className="rounded-lg px-3 py-1.5 text-xs text-slate-500 hover:bg-white/[0.05]">3</button>
                  <button type="button" className="rounded-lg border border-white/[0.07] px-3 py-1.5 text-xs text-slate-400 hover:bg-white/[0.05]">Keyingi</button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      {savedMessage && (
        <div role="status" className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-xl border border-emerald-400/20 bg-[#151b1a] px-4 py-3 text-sm text-emerald-200 shadow-2xl">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/15"><Check size={14} /></span>
          {savedMessage}
        </div>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsModalOpen(false)
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="modal-title" className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/[0.09] bg-[#11141b] shadow-2xl shadow-black/50">
            <div className="flex items-start justify-between border-b border-white/[0.06] px-6 py-5">
              <div>
                <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300"><UsersRound size={18} /></span>
                <h2 id="modal-title" className="text-lg font-semibold text-white">Yangi mijoz qo‘shish</h2>
                <p className="mt-1 text-xs text-slate-500">Mijoz ma’lumotlarini kiriting va saqlang.</p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)} disabled={isSubmitting} aria-label="Modalni yopish" className="rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={addCustomer} className="space-y-4 px-6 py-5">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">To‘liq ism <span className="text-violet-300">*</span></span>
                <input name="name" required autoFocus placeholder="Masalan, Ali Valiyev" className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 text-sm text-slate-200 outline-none placeholder:text-slate-700 focus:border-violet-400/50" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">Kompaniya <span className="text-violet-300">*</span></span>
                <span className="relative block">
                  <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input name="company" required placeholder="Kompaniya nomi" className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-700 focus:border-violet-400/50" />
                </span>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-400">Elektron pochta <span className="text-violet-300">*</span></span>
                  <span className="relative block">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                    <input type="email" name="email" required placeholder="email@kompaniya.uz" className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-700 focus:border-violet-400/50" />
                  </span>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-400">Telefon raqami <span className="text-violet-300">*</span></span>
                  <span className="relative block">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                    <input type="tel" name="phone" required placeholder="+998 90 123 45 67" className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-700 focus:border-violet-400/50" />
                  </span>
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">Mijoz holati</span>
                <select name="status" defaultValue="Faol" className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0b0d12] px-3 text-sm text-slate-200 outline-none focus:border-violet-400/50">
                  <option>Faol</option>
                  <option>Muzokarada</option>
                  <option>Kutilmoqda</option>
                </select>
              </label>
              {formError && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-xs text-rose-200">{formError}</p>}
              <div className="flex justify-end gap-2 border-t border-white/[0.06] pt-4">
                <button type="button" disabled={isSubmitting} onClick={() => setIsModalOpen(false)} className="h-10 rounded-lg border border-white/[0.08] px-4 text-sm font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-50">Bekor qilish</button>
                <button type="submit" disabled={isSubmitting} className="flex h-10 items-center gap-2 rounded-lg bg-violet-500 px-4 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-wait disabled:opacity-60">
                  <Plus size={16} /> {isSubmitting ? 'Saqlanmoqda...' : 'Mijozni saqlash'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
