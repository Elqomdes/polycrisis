import { SimulationStudio } from '@/components/SimulationStudio';
import Link from 'next/link';

export default function GameTheoryPage() {
  return (
    <section className="container">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Link href="/simulation" className="muted" aria-label="Geri">
          ← Simülasyon Merkezi
        </Link>
      </div>

      <h1 style={{ fontSize: 28, margin: '8px 0' }}>Oyun Teorisi ile Çalışma</h1>
      <p className="muted" style={{ fontSize: 16, lineHeight: 1.6 }}>
        Bu modülde, aktörlerin stratejik etkileşimlerini “klasik + teknolojik” bir stüdyo ile; kendi verini (CSV/JSON) içe aktararak,
        Ekonomi – Enerji – İklim–Sağlık – Jeopolitik – Tedarik zinciri – Toplumsal – Siyasal – Dijital kriz paketleri üzerinden simüle edebilirsin.
      </p>

      <div className="section" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16 }}>
        <aside className="card" style={{ position: 'sticky', top: 16, alignSelf: 'start', padding: 12, display: 'grid', gap: 12 }} aria-label="Yardımcı Panel">
          <div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Atölye Kılavuzu</div>
            <ol style={{ margin: 0, paddingLeft: 18 }}>
              <li style={{ marginBottom: 6 }}><a href="#veri-senaryo">Verini içe aktar (CSV/JSON)</a></li>
              <li style={{ marginBottom: 6 }}><a href="#kriz-kategorileri">Kriz paketlerinden şok ekle</a></li>
              <li style={{ marginBottom: 6 }}><a href="#harita-ve-inceleme">Haritadan ülke(leri) seç</a></li>
              <li style={{ marginBottom: 6 }}><a href="#zaman-ve-ayarlar">Zamanı çalıştır / hız ayarla</a></li>
              <li><a href="#zaman-cizgisi">Zaman çizelgesinden adımları gez</a></li>
            </ol>
          </div>
          <div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Hızlı Navigasyon</div>
            <nav aria-label="Bölüm kısayolları" style={{ display: 'grid', gap: 8 }}>
              <a className="btn secondary" href="#zaman-ve-ayarlar">Zaman ve Ayarlar</a>
              <a className="btn secondary" href="#kriz-kategorileri">Kriz Kategorileri</a>
              <a className="btn secondary" href="#veri-senaryo">Veri ve Senaryo</a>
              <a className="btn secondary" href="#harita-ve-inceleme">Harita ve İnceleyici</a>
              <a className="btn secondary" href="#zaman-cizgisi">Zaman Çizgisi</a>
            </nav>
          </div>
          <div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>İpuçları</div>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              <li style={{ marginBottom: 6 }} className="muted">CSV biçimi: <code>countryCode,t0,t1,...</code></li>
              <li style={{ marginBottom: 6 }} className="muted">JSON biçimi: <code>{"{ totalSteps, series: { \"TR\": [...] } }"}</code></li>
              <li className="muted">Seçim: haritada ülkeye tıklayarak aç/kapa.</li>
            </ul>
          </div>
        </aside>

        <div>
          <SimulationStudio />
        </div>
      </div>
    </section>
  );
}
