import { ImageResponse } from 'next/og';

export const alt = 'Murshi.dev — Muhammed Murshid, Software Engineer and Applied AI';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 76, background: '#10151f', color: '#f8fafc', fontFamily: 'Arial' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, color: '#93c5fd', fontSize: 28, fontWeight: 700 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, border: '2px solid #2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>m</div>
        murshi.dev
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 62, fontWeight: 700, letterSpacing: -2 }}>Muhammed Murshid</div>
        <div style={{ fontSize: 30, color: '#93c5fd' }}>Software Engineer · Applied AI · Cloud & Data</div>
        <div style={{ fontSize: 24, color: '#94a3b8' }}>Think like an engineer. Build with AI.</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, color: '#64748b' }}>
        <span>Engineering · Projects · Learning</span><span>https://murshi.dev</span>
      </div>
    </div>,
    { ...size },
  );
}
