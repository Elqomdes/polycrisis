"use client";

import { WorldChoroplethMap, type CountryValue } from '@/components/WorldChoroplethMap';

const sampleData: CountryValue[] = [
  { countryCode: 'TR', value: 23.5 },
  { countryCode: 'DE', value: 41.2 },
  { countryCode: 'FR', value: 36.8 },
  { countryCode: 'ES', value: 29.4 },
  { countryCode: 'IT', value: 31.1 },
  { countryCode: 'GB', value: 38.2 },
  { countryCode: 'SE', value: 45.3 },
  { countryCode: 'NO', value: 52.6 },
  { countryCode: 'US', value: 60.1 },
  { countryCode: 'CN', value: 22.0 },
  { countryCode: 'RU', value: 18.7 },
  { countryCode: 'BR', value: 15.9 },
  { countryCode: 'IN', value: 12.3 },
  { countryCode: 'ZA', value: 10.8 },
  { countryCode: 'JP', value: 27.6 },
  { countryCode: 'AU', value: 34.2 },
  // Missing value example
  { countryCode: 'GR', value: null },
];

export default function WorldChoroplethExamplePage() {
  return (
    <section className="container">
      <h1 style={{ fontSize: 28, margin: '8px 0' }}>World Choropleth Map — Örnek</h1>
      <p className="muted" style={{ fontSize: 16, lineHeight: 1.6 }}>
        Aşağıdaki harita, ülke değerlerine göre bir renk skalası uygular. Boş değerler gri gösterilir.
      </p>

      <div className="mt-4">
        <WorldChoroplethMap
          data={sampleData}
          minValue={0}
          maxValue={70}
          legendTitle="kWh"
          valueFormatter={(v) => (v == null ? 'Veri yok' : `${v.toFixed(1)} kWh`)}
          onCountryClick={(code) => {
            // eslint-disable-next-line no-alert
            alert(`Ülke tıklandı: ${code}`);
          }}
        />
      </div>
    </section>
  );
}


