\"use client\";

import { useCallback, useMemo, useRef, useState } from 'react';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { feature } from 'topojson-client';
import type { GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
// Import world topojson locally (bundled, no runtime network calls)
// world-atlas provides a compact world TopoJSON with country polygons
// @ts-expect-error: JSON import from node module is allowed by Next.js config
import world110m from 'world-atlas/world/110m.json';
import { scaleLinear } from 'd3-scale';
import { interpolateYlGnBu } from 'd3-scale-chromatic';
import countries from 'i18n-iso-countries';
// Localize country names; fall back to EN if TR not available
// @ts-expect-error: json locale import
import trLocale from 'i18n-iso-countries/langs/tr.json';
// @ts-expect-error: json locale import
import enLocale from 'i18n-iso-countries/langs/en.json';

countries.registerLocale(trLocale);
countries.registerLocale(enLocale);

export type CountryValue = {
  countryCode: string; // ISO 3166-1 alpha-2, e.g. "DE", "FR", "TR"
  value: number | null;
};

export type WorldChoroplethMapProps = {
  data: CountryValue[];
  minValue?: number;
  maxValue?: number;
  onCountryClick?: (countryCode: string) => void;
  // Customization hooks
  legendTitle?: string;
  valueFormatter?: (value: number | null) => string;
  locale?: 'tr' | 'en';
  // Colors
  nullColorHex?: string; // for missing/null values
};

type TooltipState = {
  visible: boolean;
  x: number;
  y: number;
  name: string;
  code: string;
  value: number | null;
};

const COUNTRIES_OBJECT_KEY = 'countries';

export function WorldChoroplethMap({
  data,
  minValue,
  maxValue,
  onCountryClick,
  legendTitle = 'Değer',
  valueFormatter = (v) => (v == null ? 'Veri yok' : `${v}`),
  locale = 'tr',
  nullColorHex = '#e5e7eb', // neutral grey
}: WorldChoroplethMapProps) {
  const dataMap = useMemo(() => {
    const map = new Map<string, number | null>();
    for (const d of data) {
      map.set(d.countryCode.toUpperCase(), d.value);
    }
    return map;
  }, [data]);

  // Convert world topojson to geojson FeatureCollection (one-time)
  const geoJson = useMemo(() => {
    const obj = (world110m.objects as Record<string, GeometryCollection>)[COUNTRIES_OBJECT_KEY];
    const feat = feature(world110m as any, obj) as FeatureCollection<Geometry, any>;
    return feat;
  }, []);

  const dataExtent = useMemo(() => {
    const values = data.map((d) => d.value).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (values.length === 0) return { min: 0, max: 1 };
    return { min: Math.min(...values), max: Math.max(...values) };
  }, [data]);

  const domainMin = minValue ?? dataExtent.min;
  const domainMax = maxValue ?? dataExtent.max;

  const colorScale = useMemo(() => {
    if (domainMin === domainMax) {
      const mid = 0.5;
      return (v: number) => interpolateYlGnBu(mid);
    }
    const scale = scaleLinear().domain([domainMin, domainMax]).range([0, 1]).clamp(true);
    return (v: number) => interpolateYlGnBu(scale(v));
  }, [domainMin, domainMax]);

  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    name: '',
    code: '',
    value: null,
  });
  const containerRef = useRef<HTMLDivElement | null>(null);

  const getA2FromGeoId = useCallback((geoId: number | string | undefined): string | null => {
    if (geoId == null) return null;
    const numStr = String(geoId).padStart(3, '0');
    // i18n-iso-countries can convert numeric -> alpha-2
    const a2 = countries.numericToAlpha2(numStr);
    return a2 ?? null;
  }, []);

  const getCountryName = useCallback(
    (a2: string | null): string => {
      if (!a2) return 'Bilinmeyen';
      return (
        countries.getName(a2, locale) ||
        countries.getName(a2, 'tr') ||
        countries.getName(a2, 'en') ||
        a2
      );
    },
    [locale]
  );

  const handleMove = useCallback((evt: React.MouseEvent | React.TouchEvent, code: string, name: string, value: number | null) => {
    let clientX = 0;
    let clientY = 0;
    if ('touches' in evt && evt.touches.length > 0) {
      clientX = evt.touches[0].clientX;
      clientY = evt.touches[0].clientY;
    } else if ('clientX' in evt) {
      clientX = (evt as React.MouseEvent).clientX;
      clientY = (evt as React.MouseEvent).clientY;
    }
    const rect = containerRef.current?.getBoundingClientRect();
    const localX = rect ? clientX - rect.left : clientX;
    const localY = rect ? clientY - rect.top : clientY;
    setTooltip({
      visible: true,
      x: localX,
      y: localY,
      name,
      code,
      value,
    });
  }, []);

  const handleLeave = useCallback(() => {
    setTooltip((t) => ({ ...t, visible: false }));
  }, []);

  const legendGradient = useMemo(() => {
    const stops: string[] = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const v = domainMin + t * (domainMax - domainMin);
      const color = interpolateYlGnBu(t);
      stops.push(`${color} ${Math.round(t * 100)}%`);
    }
    return `linear-gradient(90deg, ${stops.join(', ')})`;
  }, [domainMin, domainMax]);

  return (
    <div ref={containerRef} className=\"w-full\">
      <div className=\"relative w-full aspect-[16/9]\">
        <ComposableMap
          projectionConfig={{ scale: 147 }}
          style={{ width: '100%', height: '100%' }}
        >
          <Geographies geography={geoJson as any}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const a2 = getA2FromGeoId(geo.id);
                const val = a2 ? (dataMap.has(a2) ? (dataMap.get(a2) ?? null) : null) : null;
                const fill =
                  val == null || !Number.isFinite(val) ? nullColorHex : colorScale(val as number);
                const name = getCountryName(a2);
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseMove={(e) => handleMove(e, a2 ?? '??', name, val)}
                    onMouseLeave={handleLeave}
                    onTouchStart={(e) => handleMove(e, a2 ?? '??', name, val)}
                    onTouchMove={(e) => handleMove(e, a2 ?? '??', name, val)}
                    onTouchEnd={handleLeave}
                    onClick={() => {
                      if (a2 && onCountryClick) onCountryClick(a2);
                    }}
                    style={{
                      default: { outline: 'none', stroke: '#ffffff', strokeWidth: 0.5 },
                      hover: { outline: 'none', stroke: '#111827', strokeWidth: 1.2 },
                      pressed: { outline: 'none', stroke: '#1d4ed8', strokeWidth: 1.2 },
                    }}
                    fill={fill}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>

        {tooltip.visible && (
          <div
            className=\"pointer-events-none absolute z-10 rounded-md bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-black/5 max-w-xs\"
            style={{
              left: tooltip.x + 12,
              top: tooltip.y + 12,
            }}
            role=\"tooltip\"
          >
            <div className=\"font-semibold text-gray-900\">{tooltip.name}</div>
            <div className=\"text-gray-600\">
              {valueFormatter(tooltip.value)}
            </div>
          </div>
        )}
      </div>

      <div className=\"mt-3\">
        <div className=\"mb-1 text-sm font-medium text-gray-700\">{legendTitle}</div>
        <div
          className=\"h-3 w-full rounded\"
          style={{ background: legendGradient }}
          aria-hidden=\"true\"
        />
        <div className=\"mt-1 flex w-full justify-between text-xs text-gray-600\">
          <span>{valueFormatter(domainMin)}</span>
          <span>{valueFormatter(domainMax)}</span>
        </div>
      </div>
    </div>
  );
}


