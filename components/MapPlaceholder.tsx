export function MapPlaceholder() {
  return (
    <div
      className="card"
      style={{
        width: '100%',
        minHeight: 360,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#5b6476',
        textAlign: 'center',
        background:
          'repeating-linear-gradient(45deg, #f8fafc, #f8fafc 10px, #f1f5f9 10px, #f1f5f9 20px)',
      }}
      aria-label="Etkileşimli Harita (yakında)"
      role="img"
    >
      <div>
        <div style={{ fontWeight: 700, color: '#0b1021', marginBottom: 6 }}>
          Etkileşimli Harita (yakında)
        </div>
        <div className="muted">
          Avrupa ülkeleri ve Türkiye ile etkileşimli harita burada yer alacak.
        </div>
      </div>
    </div>
  );
}


