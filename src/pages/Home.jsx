import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import HeroVideo from '../components/HeroVideo'

const FAQ_DATA = {
  uz: [
    { q: 'SovutishHub qanday ishlaydi?', a: 'Fermerlar omborlarni qidiradi, narx va sharoitni solishtiradi, bron so‘rovi yuboradi. Ombor egasi qabul yoki rad qiladi — hammasi onlayn.' },
    { q: 'To‘lov qanday amalga oshiriladi?', a: 'Hozircha bronlash va kelishuv platformada, to‘lov ombor egasi bilan kelishilgan tartibda amalga oshiriladi.' },
    { q: 'Qaysi mahsulotlar saqlanadi?', a: 'Meva, sabzavot va boshqa qishloq xo‘jaligi mahsulotlari — ombor harorati va sig‘imiga qarab.' },
    { q: 'Ombor egasi bo‘lsam nima qilaman?', a: 'Ro‘yxatdan o‘ting, omboringizni joylashtiring, so‘rovlarni qabul qiling. Telegram orqali ham bildirishnoma olasiz.' }
  ],
  ru: [
    { q: 'Как работает SovutishHub?', a: 'Фермеры ищут склады, сравнивают цены и условия, отправляют заявку. Владелец принимает или отклоняет — всё онлайн.' },
    { q: 'Как производится оплата?', a: 'Бронирование на платформе; оплата — по договорённости с владельцем склада.' },
    { q: 'Какие продукты можно хранить?', a: 'Фрукты, овощи и другая сельхозпродукция — в зависимости от температуры и ёмкости склада.' },
    { q: 'Что делать владельцу склада?', a: 'Зарегистрируйтесь, добавьте склад, принимайте заявки. Уведомления также в Telegram.' }
  ],
  en: [
    { q: 'How does SovutishHub work?', a: 'Farmers search warehouses, compare prices and conditions, and send booking requests. Owners accept or reject — all online.' },
    { q: 'How does payment work?', a: 'Booking is on the platform; payment is arranged with the warehouse owner.' },
    { q: 'What produce can be stored?', a: 'Fruits, vegetables and other agricultural goods — based on temperature and capacity.' },
    { q: 'What if I own a warehouse?', a: 'Register, list your facility, manage requests. You can also get Telegram notifications.' }
  ]
}

const TESTIMONIALS = {
  uz: [
    { name: 'Karimov Jasur', role: 'Fermer, Toshkent', text: 'Hosilimni yo‘qotmasdan saqladim. Ombor topish endi oson — SovutishHub orqali 1 kunda bron qildim.' },
    { name: 'Azizova Nilufar', role: 'Ombor egasi, Samarqand', text: 'Bo‘sh sig‘imim endi bo‘sh yotmaydi. Fermerlardan so‘rovlar keladi, Telegramdan ham ko‘raman.' },
    { name: 'Rakhimov Bekzod', role: 'Fermer, Farg‘ona', text: 'Narxlarni solishtirish va hisoblash juda qulay. Platforma oddiy va tushunarli.' }
  ],
  ru: [
    { name: 'Каримов Жасур', role: 'Фермер, Ташкент', text: 'Сохранил урожай без потерь. Склад нашёл за день через SovutishHub.' },
    { name: 'Азизова Нилуфар', role: 'Владелец склада, Самарканд', text: 'Свободная ёмкость больше не простаивает. Заявки приходят и в Telegram.' },
    { name: 'Рахимов Бекзод', role: 'Фермер, Фергана', text: 'Сравнивать цены и считать стоимость удобно. Платформа простая.' }
  ],
  en: [
    { name: 'Karimov Jasur', role: 'Farmer, Tashkent', text: 'Saved my harvest without losses. Booked storage in one day via SovutishHub.' },
    { name: 'Azizova Nilufar', role: 'Warehouse owner, Samarkand', text: 'Idle capacity is now used. Requests come in, including via Telegram.' },
    { name: 'Rakhimov Bekzod', role: 'Farmer, Fergana', text: 'Comparing prices and calculating cost is easy. Clean platform.' }
  ]
}

const CATEGORIES = [
  { icon: '🍎', key: 'olma', uz: 'Olma', ru: 'Яблоки', en: 'Apples' },
  { icon: '🍇', key: 'uzum', uz: 'Uzum', ru: 'Виноград', en: 'Grapes' },
  { icon: '🥔', key: 'kartoshka', uz: 'Kartoshka', ru: 'Картофель', en: 'Potato' },
  { icon: '🥕', key: 'sabzi', uz: 'Sabzi', ru: 'Морковь', en: 'Carrot' },
  { icon: '🍈', key: 'qovun', uz: 'Qovun', ru: 'Дыня', en: 'Melon' },
  { icon: '🧅', key: 'piyoz', uz: 'Piyoz', ru: 'Лук', en: 'Onion' }
]

export default function Home() {
  const { t, lang } = useLanguage()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [warehouses, setWarehouses] = useState([])
  const [loading, setLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState(0)
  const [search, setSearch] = useState({
    produce: '', capacity: '', location: '', startDate: ''
  })

  const L = lang || 'uz'
  const faqs = FAQ_DATA[L] || FAQ_DATA.uz
  const reviews = TESTIMONIALS[L] || TESTIMONIALS.uz

  useEffect(() => {
    api.get('/warehouses?available=true')
      .then(res => {
        if (res.data.success) setWarehouses(res.data.warehouses.slice(0, 3))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search.produce) params.set('produce', search.produce)
    if (search.capacity) params.set('minCapacity', search.capacity)
    if (search.location) params.set('location', search.location)
    navigate(`/warehouses?${params.toString()}`)
  }

  const farmerCta = user?.role === 'farmer' ? '/warehouses' : '/register'
  const ownerCta = user?.role === 'warehouse_owner' ? '/dashboard/owner' : '/register'

  return (
    <>
      {/* HERO — cinematic like InnoGreen */}
      <section className="hero hero-cinematic">
        <HeroVideo />
        <div className="container hero-inner">
          <div className="hero-grid">
            <div className="hero-content anim-fade-up">
              <span className="hero-badge">SovutishHub · AgroTech</span>
              <h1>{t('heroTitle')}</h1>
              <p>{t('heroSubtitle')}</p>
              <div className="hero-actions">
                <Link to={farmerCta} className="btn btn-primary btn-lg">{t('ctaFarmer')}</Link>
                <Link to={ownerCta} className="btn btn-secondary btn-lg">{t('ctaOwner')}</Link>
              </div>
              <div className="hero-stats-inline">
                <div><strong>50+</strong><span>{L === 'ru' ? 'Складов' : L === 'en' ? 'Warehouses' : 'Omborlar'}</span></div>
                <div><strong>3</strong><span>{L === 'ru' ? 'Языка' : L === 'en' ? 'Languages' : 'Til'}</span></div>
                <div><strong>24/7</strong><span>{L === 'ru' ? 'Онлайн' : L === 'en' ? 'Online' : 'Onlayn'}</span></div>
              </div>
            </div>

            <div className="hero-search anim-fade-up anim-delay-2">
              <h3>{t('searchStorage')}</h3>
              <form onSubmit={handleSearch}>
                <div className="hero-search-grid">
                  <div className="form-group">
                    <label>{t('filterProduce')}</label>
                    <select className="form-control" value={search.produce} onChange={e => setSearch({ ...search, produce: e.target.value })}>
                      <option value="">{t('all')}</option>
                      <option value="olma">Olma</option>
                      <option value="uzum">Uzum</option>
                      <option value="kartoshka">Kartoshka</option>
                      <option value="sabzi">Sabzi</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>{t('filterCapacity')}</label>
                    <input type="number" className="form-control" placeholder="5000" value={search.capacity} onChange={e => setSearch({ ...search, capacity: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>{t('filterLocation')}</label>
                    <input className="form-control" placeholder="Toshkent..." value={search.location} onChange={e => setSearch({ ...search, location: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>{t('startDate')}</label>
                    <input type="date" className="form-control" value={search.startDate} onChange={e => setSearch({ ...search, startDate: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary w-full" style={{ marginTop: 8 }}>{t('ctaFarmer')}</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="section section-stats">
        <div className="container">
          <div className="stats-row">
            {[
              { v: '50+', l: L === 'en' ? 'Warehouses' : L === 'ru' ? 'Складов' : 'Omborlar' },
              { v: '1000+', l: L === 'en' ? 'Farmers' : L === 'ru' ? 'Фермеров' : 'Fermerlar' },
              { v: '3', l: L === 'en' ? 'Languages' : L === 'ru' ? 'Языка' : 'Til' },
              { v: '24/7', l: L === 'en' ? 'Support' : L === 'ru' ? 'Поддержка' : 'Yordam' }
            ].map((s, i) => (
              <div key={i} className="stat-card anim-reveal">
                <div className="value">{s.v}</div>
                <div className="label">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="section">
        <div className="container">
          <p className="section-eyebrow">{L === 'en' ? 'Why us' : L === 'ru' ? 'Почему мы' : 'Nega biz'}</p>
          <h2 className="section-title" style={{ textAlign: 'center' }}>
            {L === 'en' ? 'Why farmers choose SovutishHub' : L === 'ru' ? 'Почему выбирают SovutishHub' : 'Fermerlar nima uchun SovutishHubni tanlaydi'}
          </h2>
          <p className="section-subtitle" style={{ margin: '8px auto 40px', textAlign: 'center' }}>
            {t('heroSubtitle')}
          </p>
          <div className="grid-3">
            {[
              { icon: '🔍', t: t('benefit1'), d: L === 'en' ? 'Clear prices per kg/month' : L === 'ru' ? 'Прозрачные цены за кг/мес' : 'kg/oy bo‘yicha ochiq narxlar' },
              { icon: '⚡', t: t('benefit2'), d: L === 'en' ? 'Request in a few clicks' : L === 'ru' ? 'Заявка за пару кликов' : 'Bir necha bosishda so‘rov' },
              { icon: '🏭', t: t('benefit3'), d: L === 'en' ? 'Verified cold storage' : L === 'ru' ? 'Проверенные склады' : 'Tekshirilgan sovutish omborlari' },
              { icon: '📱', t: t('benefit4'), d: L === 'en' ? 'Live booking status' : L === 'ru' ? 'Статус в реальном времени' : 'Jonli bron holati' },
              { icon: '❄️', t: L === 'en' ? 'Right temperature' : L === 'ru' ? 'Нужная температура' : 'Kerakli harorat', d: L === 'en' ? 'Filter by °C range' : L === 'ru' ? 'Фильтр по °C' : '°C oralig‘i bo‘yicha filtr' },
              { icon: '💬', t: 'Telegram', d: L === 'en' ? 'Notify owners instantly' : L === 'ru' ? 'Мгновенные уведомления' : 'Egaga darhol xabar' }
            ].map((item, i) => (
              <div key={i} className="why-card anim-reveal">
                <div className="why-icon">{item.icon}</div>
                <h3>{item.t}</h3>
                <p>{item.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section section-alt">
        <div className="container">
          <p className="section-eyebrow">{L === 'en' ? 'Categories' : L === 'ru' ? 'Категории' : 'Kategoriyalar'}</p>
          <h2 className="section-title" style={{ textAlign: 'center' }}>
            {L === 'en' ? 'Store by produce type' : L === 'ru' ? 'Хранение по типу продукции' : 'Mahsulot turiga qarab saqlash'}
          </h2>
          <div className="cat-grid">
            {CATEGORIES.map(c => (
              <Link key={c.key} to={`/warehouses?produce=${c.key}`} className="cat-card">
                <span className="cat-icon">{c.icon}</span>
                <span className="cat-name">{c[L] || c.uz}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section">
        <div className="container">
          <p className="section-eyebrow">{L === 'en' ? 'Process' : L === 'ru' ? 'Процесс' : 'Jarayon'}</p>
          <h2 className="section-title" style={{ textAlign: 'center' }}>{t('howItWorks')}</h2>
          <div className="process-track">
            {[
              { n: '01', title: t('step1Title'), desc: t('step1Desc') },
              { n: '02', title: t('step2Title'), desc: t('step2Desc') },
              { n: '03', title: t('step3Title'), desc: t('step3Desc') }
            ].map((s, i) => (
              <div key={s.n} className="process-step">
                <div className="process-num">{s.n}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                {i < 2 && <div className="process-line" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED WAREHOUSES */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">{L === 'en' ? 'Popular' : L === 'ru' ? 'Популярное' : 'Mashhur'}</p>
              <h2 className="section-title">{t('featuredWarehouses')}</h2>
            </div>
            <Link to="/warehouses" className="btn btn-ghost btn-sm">{t('viewAll')}</Link>
          </div>
          {loading ? <div className="spinner" /> : (
            <div className="grid-3">
              {warehouses.map(w => (
                <Link to={`/warehouses/${w._id}`} key={w._id} className="wh-card">
                  <img
                    className="wh-card-img"
                    src={w.images?.[0] || 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600'}
                    alt={w.name}
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600' }}
                  />
                  <div className="wh-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <h3>{w.name}</h3>
                      <span className="badge badge-available">{t('statusAvailable')}</span>
                    </div>
                    <div className="wh-meta">
                      <span>📍 {w.location}</span>
                      <span>🌡️ {w.temperatureMin}–{w.temperatureMax}°C</span>
                    </div>
                    <div className="wh-price">
                      {Number(w.price).toLocaleString()} <small>soʻm / {t('perMonth')}</small>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section">
        <div className="container">
          <p className="section-eyebrow">{L === 'en' ? 'Reviews' : L === 'ru' ? 'Отзывы' : 'Fikrlar'}</p>
          <h2 className="section-title" style={{ textAlign: 'center' }}>
            {L === 'en' ? 'What clients say' : L === 'ru' ? 'Что говорят клиенты' : 'Mijozlar nima deydi'}
          </h2>
          <div className="grid-3" style={{ marginTop: 36 }}>
            {reviews.map((r, i) => (
              <div key={i} className="review-card">
                <p className="review-text">“{r.text}”</p>
                <div className="review-author">
                  <div className="review-avatar">{r.name.charAt(0)}</div>
                  <div>
                    <strong>{r.name}</strong>
                    <span>{r.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section section-alt">
        <div className="container" style={{ maxWidth: 760 }}>
          <p className="section-eyebrow" style={{ textAlign: 'center' }}>FAQ</p>
          <h2 className="section-title" style={{ textAlign: 'center' }}>
            {L === 'en' ? 'Frequently asked questions' : L === 'ru' ? 'Частые вопросы' : 'Tez-tez so‘raladigan savollar'}
          </h2>
          <div className="faq-list">
            {faqs.map((f, i) => (
              <div key={i} className={`faq-item ${openFaq === i ? 'open' : ''}`}>
                <button type="button" className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  {f.q}
                  <span>{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <div className="faq-a">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <h2>{L === 'en' ? 'Ready to store your harvest?' : L === 'ru' ? 'Готовы сохранить урожай?' : 'Hosilingizni saqlashga tayyormisiz?'}</h2>
            <p>{L === 'en' ? 'Join farmers and warehouse owners on SovutishHub' : L === 'ru' ? 'Присоединяйтесь к фермерам и владельцам складов' : 'Fermerlar va ombor egalari qatoriga qo‘shiling'}</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to={farmerCta} className="btn btn-primary btn-lg">{t('ctaFarmer')}</Link>
            <Link to="/register" className="btn btn-secondary btn-lg">{t('navRegister')}</Link>
          </div>
        </div>
      </section>
    </>
  )
}
