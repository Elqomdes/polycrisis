import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="container">
      <h1 style={{ fontSize: 36, margin: '8px 0' }}>
        Polikriz Çalışmaları için Simülasyon Platformu
      </h1>
      <p className="muted" style={{ fontSize: 18, lineHeight: 1.6 }}>
        Polikriz, birden fazla krizin eşzamanlı olarak ortaya çıkması, karşılıklı
        etkileşime girmesi ve bu etkileşimin toplam etkisinin krizi daha da derinleştirmesi
        anlamına gelir. Bu platform, polikriz dinamiklerini incelemek, senaryolar üretmek
        ve karar seçeneklerinin sonuçlarını değerlendirmek için tasarlanmıştır.
      </p>

      <div className="section" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link className="btn" href="/simulation">Simülasyon Merkezine Git</Link>
        <a className="btn secondary" href="#nasil-calisir">Nasıl çalışır?</a>
      </div>

      <div id="nasil-calisir" className="section" style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>1) Yaklaşımı Seç</h3>
          <p className="muted">Oyun teorisi veya ileride eklenecek alternatif yöntemlerden birini seç.</p>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>2) Harita Üzerinde Çalış</h3>
          <p className="muted">Avrupa ülkeleri ve Türkiye üzerinde senaryo kurgulayıp aktörleri etkileştir.</p>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>3) Sonuçları Değerlendir</h3>
          <p className="muted">Seçimlerin etkilerini ve ortaya çıkan dengenin özelliklerini incele.</p>
        </div>
      </div>
    </section>
  );
}


