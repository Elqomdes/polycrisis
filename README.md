## Polikriz Simülasyonları (Next.js)

Bu proje, polikriz çalışmaları için temel bir simülasyon web uygulamasıdır. İlk sürümde:
- **Ana sayfa**: Polikriz kavramının kısa açıklaması
- **Navbar**: Ana Sayfa ve Simülasyon Merkezi bağlantıları
- **Simülasyon Merkezi**: Yöntem seçimi (Oyun Teorisi aktif, diğer yöntemler yakında)
- **Oyun Teorisi**: Açıklama ve etkileşimli harita için yer tutucu (placeholder)

### Gereksinimler
- Node.js 18+ önerilir

### Kurulum
```bash
npm install
```

### Ek Bağımlılıklar (Harita için)
Bu proje `react-simple-maps`, `world-atlas`, `topojson-client`, `d3-scale`, `d3-scale-chromatic` ve ülke kodu/isimleri için `i18n-iso-countries` kullanır. Tümü `npm install` ile yüklenir.

### Geliştirme Sunucusu
```bash
npm run dev
```
Ardından tarayıcıda `http://localhost:3000` adresini açın.

### Üretim için Derleme
```bash
npm run build
npm start
```

### Proje Yapısı (özet)
```
app/
  layout.tsx
  page.tsx
  simulation/
    page.tsx
    game-theory/
      page.tsx
components/
  Navbar.tsx
  MapPlaceholder.tsx
  WorldChoroplethMap.tsx
app/examples/
  world-choropleth/
    page.tsx
```

### Notlar
- Harita şu an bir **yer tutucu** bileşen ile temsil edilmektedir. Avrupa ülkeleri ve Türkiye’yi içeren etkileşimli harita sonraki aşamada entegre edilecektir.
- Metinler Türkçe hazırlanmıştır. i18n çoklu dil desteği istenirse eklenebilir.

### Choropleth Harita Bileşeni
- Örnek sayfa: `/examples/world-choropleth`
- Bileşen: `WorldChoroplethMap` şu props'ları alır:
  - `data: { countryCode: string; value: number | null; }[]`
  - `minValue?: number`
  - `maxValue?: number`
  - `onCountryClick?: (countryCode: string) => void`
  - `legendTitle?: string`
  - `valueFormatter?: (value: number | null) => string`
  - `locale?: 'tr' | 'en'`
  - `nullColorHex?: string`



