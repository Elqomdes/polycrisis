import { MapPlaceholder } from '@/components/MapPlaceholder';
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
        Bu modülde, aktörlerin stratejik etkileşimlerini oyun teorisi çerçevesinde
        modelleyeceğiz. Eş zamanlı hamleler, ardışık hamleler ve bilgi yapıları gibi
        unsurları dikkate alarak denge analizleri yapabileceksin.
      </p>

      <div className="section">
        <h2 style={{ margin: '0 0 12px 0', fontSize: 20 }}>Harita</h2>
        <MapPlaceholder />
      </div>

      <div className="section" style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Aktörler ve Stratejiler</h3>
          <p className="muted">Ülkeler arası etkileşimde seçenekleri tanımlama (ör. işbirliği/rekabet).</p>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Ödül (Payoff) Yapıları</h3>
          <p className="muted">Sonuçlara bağlanan fayda/maliyet yapılarını belirtme.</p>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Denge Analizi</h3>
          <p className="muted">Nash dengesi, alt oyun mükemmelliği vb. analizler (yakında).</p>
        </div>
      </div>
    </section>
  );
}


