\"use client\";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';

export function Navbar() {
  const pathname = usePathname();

  const links = useMemo(
    () => [
      { href: '/', label: 'Ana Sayfa' },
      { href: '/simulation', label: 'Simülasyon Merkezi' },
      { href: '/examples/world-choropleth', label: 'Örnek Harita' },
    ],
    []
  );

  return (
    <header style={{ background: '#ffffff', borderBottom: '1px solid #e6e8ef' }}>
      <nav className=\"container\" aria-label=\"Primary\">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link href=\"/\" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: 9999, background: '#1d4ed8', display: 'inline-block' }} />
            <strong>Polikriz</strong>
          </Link>
          <ul style={{ display: 'flex', alignItems: 'center', gap: 12, listStyle: 'none', margin: 0, padding: 0 }}>
            {links.map((l) => {
              const active = pathname === l.href || (l.href !== '/' && pathname.startsWith(l.href));
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      fontWeight: 600,
                      color: active ? '#1d4ed8' : '#0b1021',
                      background: active ? 'rgba(29,78,216,0.08)' : 'transparent',
                    }}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}


