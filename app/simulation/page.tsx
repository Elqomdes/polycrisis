import Link from 'next/link';
import { MapPlaceholder } from '@/components/MapPlaceholder';

export default function SimulationCenterPage() {
  return (
    <section className="container">
      <h1 style={{ fontSize: 32, margin: '8px 0' }}>Simülasyon Merkezi — Klasik + Teknolojik</h1>
      <p className="muted" style={{ fontSize: 16, lineHeight: 1.6 }}>
        Çalışmanı hangi yaklaşımla yürüteceğini seç. Oyun Teorisi modülü, Ekonomi–Enerji–İklim-Sağlık–Jeopolitik–Tedarik zinciri–Toplumsal–Siyasal–Dijital
        kriz paketleriyle etkileşimli bir stüdyo sunar.
      </p>

      <div className="section" style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
        <Link href="/simulation/game-theory" className="card" style={{ display: 'block' }}>
          <h3 style={{ marginTop: 0 }}>Oyun Teorisi Stüdyosu</h3>
          <p className="muted">Kriz kategorilerine göre şoklar ekleyerek stratejik dengeleri incele.</p>
        </Link>
        <div className="card" aria-disabled="true" style={{ opacity: .6 }}>
          <h3 style={{ marginTop: 0 }}>Diğer Yöntem (yakında)</h3>
          <p className="muted">Ajan tabanlı modelleme, sistem dinamiği vb. yöntemler eklenecek.</p>
        </div>
      </div>

      <div className="section">
        <h2 style={{ margin: '0 0 12px 0', fontSize: 20 }}>Bölgesel Bağlam</h2>
        <MapPlaceholder />
      </div>
    </section>
  );
}


