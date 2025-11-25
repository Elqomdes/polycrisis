"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WorldChoroplethMap, type CountryValue } from './WorldChoroplethMap';
import { Sparkline } from './Sparkline';
import countries from 'i18n-iso-countries';

type ShockTargetMode = 'selected' | 'global';

type Shock = {
  id: string;
  name: string;
  category?: CrisisCategoryKey;
  intensity: number; // 0..100
  startStep: number;
  duration: number; // steps
  decay: number; // 0.01..1 (higher = faster decay)
  target: ShockTargetMode;
  colorHex: string;
};

type Scenario = {
  shocks: Shock[];
  totalSteps: number;
};

type CrisisCategoryKey =
  | 'economy'
  | 'energy'
  | 'climate_health'
  | 'geopolitics'
  | 'supply_chain'
  | 'societal'
  | 'political'
  | 'digital';

const CRISIS_CATEGORIES: { key: CrisisCategoryKey; label: string; colorHex: string }[] = [
  { key: 'economy', label: 'Ekonomi', colorHex: '#0ea5e9' },
  { key: 'energy', label: 'Enerji', colorHex: '#f59e0b' },
  { key: 'climate_health', label: 'İklim–Sağlık', colorHex: '#10b981' },
  { key: 'geopolitics', label: 'Jeopolitik', colorHex: '#ef4444' },
  { key: 'supply_chain', label: 'Tedarik zinciri', colorHex: '#8b5cf6' },
  { key: 'societal', label: 'Toplumsal', colorHex: '#22c55e' },
  { key: 'political', label: 'Siyasal', colorHex: '#3b82f6' },
  { key: 'digital', label: 'Dijital', colorHex: '#14b8a6' },
];

type ShockTemplate = Omit<Shock, 'id' | 'startStep'>;

const CATEGORY_PRESETS: Record<CrisisCategoryKey, ShockTemplate[]> = {
  economy: [
    { name: 'Enflasyonist Baskı', category: 'economy', intensity: 55, duration: 48, decay: 0.06, target: 'global', colorHex: '#0ea5e9' },
    { name: 'Reel Sıkılaşma', category: 'economy', intensity: 35, duration: 30, decay: 0.12, target: 'global', colorHex: '#0284c7' },
  ],
  energy: [
    { name: 'Enerji Şoku', category: 'energy', intensity: 65, duration: 36, decay: 0.08, target: 'global', colorHex: '#f59e0b' },
    { name: 'Gaz Arz Azalışı', category: 'energy', intensity: 50, duration: 24, decay: 0.10, target: 'selected', colorHex: '#d97706' },
  ],
  climate_health: [
    { name: 'Kuraklık', category: 'climate_health', intensity: 40, duration: 60, decay: 0.05, target: 'selected', colorHex: '#10b981' },
    { name: 'Salgın Dalgası', category: 'climate_health', intensity: 45, duration: 20, decay: 0.18, target: 'global', colorHex: '#059669' },
  ],
  geopolitics: [
    { name: 'Güvenlik Gerginliği', category: 'geopolitics', intensity: 70, duration: 18, decay: 0.16, target: 'selected', colorHex: '#ef4444' },
    { name: 'Yaptırım Turbülansı', category: 'geopolitics', intensity: 50, duration: 26, decay: 0.12, target: 'selected', colorHex: '#dc2626' },
  ],
  supply_chain: [
    { name: 'Tedarik Aksamaları', category: 'supply_chain', intensity: 50, duration: 28, decay: 0.10, target: 'global', colorHex: '#8b5cf6' },
    { name: 'Lojistik Sıkışma', category: 'supply_chain', intensity: 35, duration: 22, decay: 0.14, target: 'selected', colorHex: '#7c3aed' },
  ],
  societal: [
    { name: 'Toplumsal Gerilim', category: 'societal', intensity: 40, duration: 24, decay: 0.14, target: 'selected', colorHex: '#22c55e' },
    { name: 'Göç Dalgası', category: 'societal', intensity: 45, duration: 24, decay: 0.12, target: 'selected', colorHex: '#16a34a' },
  ],
  political: [
    { name: 'Seçim Belirsizliği', category: 'political', intensity: 35, duration: 18, decay: 0.16, target: 'global', colorHex: '#3b82f6' },
    { name: 'Yönetim Krizi', category: 'political', intensity: 55, duration: 16, decay: 0.20, target: 'selected', colorHex: '#2563eb' },
  ],
  digital: [
    { name: 'Siber Saldırı', category: 'digital', intensity: 60, duration: 8, decay: 0.30, target: 'selected', colorHex: '#14b8a6' },
    { name: 'Dijital Altyapı Kesintisi', category: 'digital', intensity: 45, duration: 14, decay: 0.20, target: 'global', colorHex: '#0d9488' },
  ],
};
function randomId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

const PRESET_SHOCKS: Omit<Shock, 'id' | 'startStep'>[] = [
  { name: 'Enerji Şoku', category: 'energy', intensity: 65, duration: 36, decay: 0.08, target: 'global', colorHex: '#f59e0b' },
  { name: 'Göç Dalgası', category: 'societal', intensity: 45, duration: 24, decay: 0.12, target: 'selected', colorHex: '#10b981' },
  { name: 'Enflasyonist Baskı', category: 'economy', intensity: 55, duration: 48, decay: 0.05, target: 'global', colorHex: '#3b82f6' },
  { name: 'Güvenlik Gerginliği', category: 'geopolitics', intensity: 70, duration: 18, decay: 0.16, target: 'selected', colorHex: '#ef4444' },
];

const allCountryCodes: string[] = Object.keys(countries.getAlpha2Codes?.() ?? {}).map((c) => c.toUpperCase());

export function SimulationStudio() {
  const [shocks, setShocks] = useState<Shock[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<Set<string>>(new Set());
  const [focusedCountry, setFocusedCountry] = useState<string | null>('TR');
  const [totalSteps, setTotalSteps] = useState<number>(120);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [tickMs, setTickMs] = useState<number>(300);
  const [valueCeiling, setValueCeiling] = useState<number>(100);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<CrisisCategoryKey | 'all'>('all');

  const timerRef = useRef<number | null>(null);

  const addShock = useCallback((tmpl: Omit<Shock, 'id' | 'startStep'>, t0: number) => {
    setShocks((prev) => [
      ...prev,
      {
        id: randomId('shock'),
        name: tmpl.name,
        intensity: clamp01(tmpl.intensity / 100) * 100,
        startStep: Math.max(0, Math.min(totalSteps - 1, t0)),
        duration: Math.max(1, Math.min(360, Math.round(tmpl.duration))),
        decay: Math.min(1, Math.max(0.01, tmpl.decay)),
        target: tmpl.target,
        colorHex: tmpl.colorHex,
      },
    ]);
  }, [totalSteps]);

  const removeShock = useCallback((id: string) => {
    setShocks((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const clearShocks = useCallback(() => {
    setShocks([]);
  }, []);

  const toggleRunning = useCallback(() => {
    setIsRunning((r) => !r);
  }, []);

  const stepOnce = useCallback(() => {
    setCurrentStep((s) => Math.min(totalSteps - 1, s + 1));
  }, [totalSteps]);

  const resetTimeline = useCallback(() => {
    setCurrentStep(0);
  }, []);

  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    if (currentStep >= totalSteps - 1) {
      setIsRunning(false);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setCurrentStep((s) => {
        if (s >= totalSteps - 1) {
          window.clearInterval(timerRef.current!);
          timerRef.current = null;
          return s;
        }
        return s + 1;
      });
    }, Math.max(30, tickMs)) as unknown as number;
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isRunning, tickMs, totalSteps, currentStep]);

  useEffect(() => {
    setCurrentStep((s) => Math.min(s, totalSteps - 1));
  }, [totalSteps]);

  const applyShocksForStep = useCallback((t: number): Map<string, number> => {
    const accum = new Map<string, number>();
    const addValue = (code: string, v: number) => {
      const prev = accum.get(code) ?? 0;
      accum.set(code, prev + v);
    };
    for (const s of shocks) {
      if (t < s.startStep) continue;
      const dt = t - s.startStep;
      const tau = Math.max(1, s.duration);
      const env = Math.exp(-dt / (tau * s.decay));
      const amp = s.intensity * env;
      const targets =
        s.target === 'global'
          ? allCountryCodes
          : Array.from(selectedCountries);
      for (const code of targets) {
        addValue(code, amp);
      }
    }
    // optional tiny smoothing over time to avoid jitter in visualization
    for (const [code, v] of accum) {
      const noise = 0.5 * (Math.sin(0.07 * t + (code.charCodeAt(0) % 7)) + 1); // 0..1
      const mixed = 0.92 * v + 0.08 * noise * valueCeiling;
      accum.set(code, Math.min(valueCeiling, Math.max(0, mixed)));
    }
    return accum;
  }, [shocks, selectedCountries, valueCeiling]);

  const seriesByCountry = useMemo(() => {
    const map = new Map<string, number[]>();
    const codesSet = new Set<string>();
    for (const s of shocks) {
      if (s.target === 'global') {
        for (const c of allCountryCodes) codesSet.add(c);
      } else {
        for (const c of selectedCountries) codesSet.add(c);
      }
    }
    if (codesSet.size === 0 && focusedCountry) {
      codesSet.add(focusedCountry);
    }
    for (let t = 0; t < totalSteps; t++) {
      const values = applyShocksForStep(t);
      const codes = codesSet.size > 0 ? Array.from(codesSet) : [];
      for (const code of codes) {
        const val = values.get(code) ?? null;
        const arr = map.get(code) ?? [];
        arr.push(val == null ? 0 : val);
        map.set(code, arr);
      }
    }
    return map;
  }, [applyShocksForStep, totalSteps, selectedCountries, focusedCountry, shocks]);

  const dataForMap: CountryValue[] = useMemo(() => {
    const stepValues = applyShocksForStep(currentStep);
    const entries: CountryValue[] = [];
    for (const [code, val] of stepValues.entries()) {
      entries.push({ countryCode: code, value: Math.round(val * 10) / 10 });
    }
    if (entries.length === 0 && focusedCountry) {
      entries.push({ countryCode: focusedCountry, value: 0 });
    }
    return entries;
  }, [applyShocksForStep, currentStep, focusedCountry]);

  const focusedSeries = focusedCountry ? seriesByCountry.get(focusedCountry) ?? new Array(totalSteps).fill(0) : new Array(totalSteps).fill(0);
  const focusedValue = focusedSeries[Math.min(currentStep, focusedSeries.length - 1)] ?? 0;

  const handleCountryClick = useCallback((code: string) => {
    setFocusedCountry(code);
    setSelectedCountries((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }, []);

  const addPresetAtNow = useCallback((idx: number) => {
    const tmpl = PRESET_SHOCKS[idx];
    if (!tmpl) return;
    addShock(tmpl, currentStep);
  }, [currentStep, addShock]);

  const addCategoryBundle = useCallback((key: CrisisCategoryKey) => {
    const bundle = CATEGORY_PRESETS[key];
    if (!bundle?.length) return;
    bundle.forEach((tmpl, i) => addShock(tmpl, currentStep + i));
  }, [currentStep, addShock]);

  const exportScenario = useCallback(async () => {
    const scenario: Scenario = { shocks, totalSteps };
    const json = JSON.stringify(scenario, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      alert('Senaryo panoya kopyalandı.');
    } catch {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scenario_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }
  }, [shocks, totalSteps]);

  const importScenarioFromText = useCallback((text: string) => {
    try {
      const parsed = JSON.parse(text) as Scenario;
      if (!parsed || !Array.isArray(parsed.shocks) || typeof parsed.totalSteps !== 'number') {
        alert('Geçersiz senaryo formatı.');
        return;
      }
      setShocks(
        parsed.shocks.map((s) => ({
          ...s,
          id: s.id || randomId('shock'),
          name: s.name || 'Şok',
          category: (s as any).category,
          intensity: Math.max(0, Math.min(100, s.intensity)),
          duration: Math.max(1, Math.min(360, Math.round(s.duration))),
          decay: Math.min(1, Math.max(0.01, s.decay)),
          target: s.target === 'selected' ? 'selected' : 'global',
          startStep: Math.max(0, Math.min(parsed.totalSteps - 1, Math.round(s.startStep))),
        }))
      );
      setTotalSteps(Math.max(10, Math.min(720, Math.round(parsed.totalSteps))));
      setCurrentStep(0);
    } catch {
      alert('JSON parse hatası.');
    }
  }, []);

  const [importTextOpen, setImportTextOpen] = useState(false);
  const [importText, setImportText] = useState('');

  return (
    <div style={{ display: 'grid', gridTemplateRows: 'auto 1fr auto', gap: 12 }}>
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, flexWrap: 'wrap' }} role="toolbar" aria-label="Zaman ve ayarlar">
        <button className="btn" onClick={toggleRunning} aria-pressed={isRunning}>
          {isRunning ? 'Duraklat' : 'Oynat'}
        </button>
        <button className="btn secondary" onClick={stepOnce}>Adım</button>
        <button className="btn secondary" onClick={resetTimeline}>Sıfırla</button>
        <div style={{ marginLeft: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
          <label className="muted">Hız</label>
          <select
            value={tickMs}
            onChange={(e) => setTickMs(Number(e.target.value))}
            style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #e6e8ef' }}
          >
            <option value={600}>Yavaş</option>
            <option value={300}>Orta</option>
            <option value={120}>Hızlı</option>
            <option value={60}>Çok Hızlı</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label className="muted">Toplam Adım</label>
          <input
            type="number"
            min={10}
            max={720}
            value={totalSteps}
            onChange={(e) => setTotalSteps(Math.max(10, Math.min(720, Number(e.target.value) || 0)))}
            style={{ width: 90, padding: '6px 8px', borderRadius: 6, border: '1px solid #e6e8ef' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label className="muted">Üst Limit</label>
          <input
            type="number"
            min={10}
            max={500}
            value={valueCeiling}
            onChange={(e) => setValueCeiling(Math.max(10, Math.min(500, Number(e.target.value) || 0)))}
            style={{ width: 90, padding: '6px 8px', borderRadius: 6, border: '1px solid #e6e8ef' }}
          />
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn secondary" onClick={() => setImportTextOpen((v) => !v)}>
            İçe Aktar
          </button>
          <button className="btn" onClick={exportScenario}>Dışa Aktar</button>
        </div>
      </div>

      <div className="card" style={{ display: 'grid', gap: 12, padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 2 }}>Kriz Kategorileri</div>
        <div className="muted" style={{ fontSize: 13, marginBottom: 6 }}>
          Ekonomi – Enerji – İklim–Sağlık – Jeopolitik – Tedarik zinciri – Toplumsal – Siyasal – Dijital krizlerine göre paket şoklar ekleyin.
        </div>
        <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
          {CRISIS_CATEGORIES.map((c) => (
            <div key={c.key} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 10, borderLeft: `4px solid ${c.colorHex}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: 9999, background: c.colorHex, display: 'inline-block' }} />
                <strong>{c.label}</strong>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="btn secondary" onClick={() => addCategoryBundle(c.key)}>Paketi Ekle</button>
                <label className="muted" htmlFor={`filter-${c.key}`} style={{ fontSize: 12 }}>Filtre</label>
                <input
                  id={`filter-${c.key}`}
                  type="radio"
                  name="category-filter"
                  checked={activeCategoryFilter === c.key}
                  onChange={() => setActiveCategoryFilter(c.key)}
                  aria-label={`${c.label} filtresi`}
                />
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
          <button className="btn secondary" onClick={() => setActiveCategoryFilter('all')}>Tüm Şokları Göster</button>
          <div className="muted" style={{ fontSize: 12 }}>
            Filtre, aşağıdaki şok listesi için geçerlidir.
          </div>
        </div>
      </div>

      {importTextOpen ? (
        <div className="card" style={{ display: 'grid', gap: 8, padding: 12 }}>
          <div className="muted">Senaryo JSON yapıştırın ve uygula’ya tıklayın.</div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={6}
            style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #e6e8ef', fontFamily: 'monospace' }}
            placeholder='{"shocks":[...],"totalSteps":120}'
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => importScenarioFromText(importText)}>Uygula</button>
            <button className="btn secondary" onClick={() => { setImportText(''); setImportTextOpen(false); }}>Kapat</button>
          </div>
        </div>
      ) : null}

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 360px', gap: 12 }}>
        <div className="card" style={{ padding: 12, display: 'grid', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Senaryo Ön Ayarları</div>
            <div style={{ display: 'grid', gap: 8 }}>
              {PRESET_SHOCKS.map((p, i) => (
                <button
                  key={p.name}
                  className="btn secondary"
                  onClick={() => addPresetAtNow(i)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 9999, background: p.colorHex, display: 'inline-block' }} />
                    {p.name}
                  </span>
                  <span className="muted">{p.target === 'global' ? 'Küresel' : 'Seçili'}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Şoklar</div>
            {shocks.length === 0 ? (
              <div className="muted">Eklenmiş şok yok. Soldaki ön ayarlardan birini ekleyin.</div>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {shocks
                  .filter((s) => activeCategoryFilter === 'all' ? true : s.category === activeCategoryFilter)
                  .map((s) => (
                  <div key={s.id} className="card" style={{ padding: 10, borderLeft: `4px solid ${s.colorHex}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div className="muted" style={{ fontSize: 12 }}>
                          {(s.category ? `${(CRISIS_CATEGORIES.find((c) => c.key === s.category)?.label ?? 'Kategori')} • ` : '')}
                          {s.target === 'global' ? 'Küresel' : 'Seçili Ülkeler'} • t0={s.startStep} • süre={s.duration} • şiddet={s.intensity}
                        </div>
                      </div>
                      <button className="btn secondary" onClick={() => removeShock(s.id)}>Sil</button>
                    </div>
                  </div>
                ))}
                {shocks.length > 0 ? (
                  <button className="btn secondary" onClick={clearShocks}>Tümünü Temizle</button>
                ) : null}
              </div>
            )}
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Seçilen Ülkeler</div>
            {selectedCountries.size === 0 ? (
              <div className="muted">Haritadan ülke seçin. Seçim: tıklayın (toggle).</div>
            ) : (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {Array.from(selectedCountries).map((c) => (
                  <span
                    key={c}
                    className="muted"
                    style={{ border: '1px solid #e6e8ef', padding: '4px 8px', borderRadius: 999 }}
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ padding: 12 }}>
          <WorldChoroplethMap
            data={dataForMap}
            minValue={0}
            maxValue={valueCeiling}
            onCountryClick={handleCountryClick}
            legendTitle="Kriz İndeksi"
            valueFormatter={(v) => (v == null ? '—' : `${v.toFixed(1)}`)}
            locale="tr"
            nullColorHex="#e5e7eb"
          />
        </div>

        <div className="card" style={{ padding: 12, display: 'grid', alignContent: 'start', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Ülke İnceleyici</div>
            <div className="muted" style={{ marginBottom: 8 }}>
              {focusedCountry ? `Seçili ülke: ${focusedCountry}` : 'Ülke seçilmedi'}
            </div>
            <Sparkline
              values={focusedSeries}
              width={320}
              height={80}
              stroke="#1d4ed8"
              fill="#1d4ed8"
              min={0}
              max={valueCeiling}
              ariaLabel="Kriz trendi"
            />
            <div style={{ marginTop: 6, fontSize: 12 }}>
              Anlık değer: <strong>{focusedValue.toFixed(1)}</strong>
            </div>
          </div>
          <div>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Bu Ülkeyi Etkileyen Şoklar</div>
            {shocks.length === 0 ? (
              <div className="muted">Şok bulunmuyor.</div>
            ) : (
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {shocks
                  .filter((s) => s.target === 'global' || (focusedCountry && selectedCountries.has(focusedCountry)))
                  .map((s) => (
                    <li key={s.id} style={{ marginBottom: 6 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 9999, background: s.colorHex, display: 'inline-block', marginRight: 6 }} />
                      {s.name} (t0={s.startStep}, süre={s.duration}, şiddet={s.intensity})
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 12 }}>
          <input
            type="range"
            min={0}
            max={Math.max(1, totalSteps - 1)}
            value={currentStep}
            onChange={(e) => setCurrentStep(Math.max(0, Math.min(totalSteps - 1, Number(e.target.value) || 0)))}
          />
          <div className="muted">Adım: <strong>{currentStep}</strong> / {totalSteps - 1}</div>
        </div>
      </div>
    </div>
  );
}


