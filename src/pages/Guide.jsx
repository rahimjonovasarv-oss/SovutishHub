import { useLanguage } from '../context/LanguageContext'

const GUIDE_DATA = [
  { id: 'olma', name: { uz: 'Olma', ru: 'Яблоко', en: 'Apple' }, temp: '0–4°C', humidity: '90–95%', duration: { uz: '3–6 oy', ru: '3–6 мес', en: '3–6 months' }, tips: { uz: 'Ventilatsiya muhim. Shikastlangan mevalarni ajrating.', ru: 'Важна вентиляция. Отделяйте повреждённые плоды.', en: 'Ventilation is important. Separate damaged fruit.' } },
  { id: 'uzum', name: { uz: 'Uzum', ru: 'Виноград', en: 'Grape' }, temp: '0–2°C', humidity: '90–95%', duration: { uz: '1–3 oy', ru: '1–3 мес', en: '1–3 months' }, tips: { uz: 'SO2 ishlov berish yordam beradi. Namlikni nazorat qiling.', ru: 'Обработка SO2 помогает. Контролируйте влажность.', en: 'SO2 treatment helps. Control humidity carefully.' } },
  { id: 'kartoshka', name: { uz: 'Kartoshka', ru: 'Картофель', en: 'Potato' }, temp: '4–8°C', humidity: '90–95%', duration: { uz: '6–8 oy', ru: '6–8 мес', en: '6–8 months' }, tips: { uz: 'Qorong\'u joyda saqlang. Yashilishni oldini oling.', ru: 'Храните в темноте. Избегайте позеленения.', en: 'Store in dark. Prevent greening.' } },
  { id: 'sabzi', name: { uz: 'Sabzi', ru: 'Морковь', en: 'Carrot' }, temp: '0–2°C', humidity: '95–98%', duration: { uz: '4–6 oy', ru: '4–6 мес', en: '4–6 months' }, tips: { uz: 'Yuqori namlik kerak. Ethylen manbalaridan uzoq tuting.', ru: 'Нужна высокая влажность. Держите вдали от этилена.', en: 'High humidity needed. Keep away from ethylene sources.' } },
  { id: 'nok', name: { uz: 'Nok', ru: 'Груша', en: 'Pear' }, temp: '-1–0°C', humidity: '90–95%', duration: { uz: '2–4 oy', ru: '2–4 мес', en: '2–4 months' }, tips: { uz: 'Pishib etishni nazorat qiling. Sovutish zanjirini uzmang.', ru: 'Контролируйте дозревание. Не прерывайте холодовую цепь.', en: 'Control ripening. Maintain cold chain.' } },
  { id: 'piyoz', name: { uz: 'Piyoz', ru: 'Лук', en: 'Onion' }, temp: '0–2°C', humidity: '65–70%', duration: { uz: '6–8 oy', ru: '6–8 мес', en: '6–8 months' }, tips: { uz: 'Past namlik. Yaxshi quritilgan holda saqlang.', ru: 'Низкая влажность. Храните хорошо высушенным.', en: 'Low humidity. Store well-cured.' } },
]

export default function Guide() {
  const { t, lang } = useLanguage()

  return (
    <div className="section">
      <div className="container">
        <h1 className="section-title">{t('guideTitle')}</h1>
        <p className="section-subtitle">{t('guideSubtitle')}</p>

        <div className="guide-grid">
          {GUIDE_DATA.map(item => (
            <div key={item.id} className="guide-card">
              <h4>{item.name[lang] || item.name.uz}</h4>
              <div className="guide-meta">
                <span><span>{t('guideTemp')}</span> <strong>{item.temp}</strong></span>
                <span><span>{t('guideHumidity')}</span> <strong>{item.humidity}</strong></span>
                <span><span>{t('guideDuration')}</span> <strong>{item.duration[lang] || item.duration.uz}</strong></span>
              </div>
              <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--navy)' }}>{t('guideTips')}:</strong>{' '}
                {item.tips[lang] || item.tips.uz}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
