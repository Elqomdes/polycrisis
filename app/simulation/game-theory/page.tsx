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
        Ekonomi – Enerji – İklim-Sağlık – Jeopolitik – Tedarik zinciri – Toplumsal – Siyasal – Dijital kriz paketleri üzerinden simüle edebilirsin.
      </p>

      <div className="section">
        <SimulationStudio />
      </div>
    </section>
  );
}
