import { ImageResponse } from 'next/og';
import { NAVY, NAVY_LIGHT } from '@/lib/brand';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const MEMBERS = ['Sócrates', 'Nietzsche', 'Marco Aurelio', 'Confucio', 'Freud'];

// Same 2006 portal look as the site: starry navy page, white panel, navy bar.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#000080',
          backgroundImage: 'radial-gradient(#ffffff 2px, transparent 3px), radial-gradient(#ffff00 2px, transparent 3px)',
          backgroundSize: '80px 80px, 120px 120px',
          backgroundPosition: '0 0, 40px 60px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ width: 1000, display: 'flex', flexDirection: 'column', background: '#fff', border: '2px solid #ccc' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 72,
              padding: '0 28px',
              background: `linear-gradient(${NAVY_LIGHT}, ${NAVY})`,
              color: '#fff',
              fontSize: 36,
              fontWeight: 700,
              letterSpacing: 3,
            }}
          >
            EL CONSEJO
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', padding: '40px 48px 44px' }}>
            <div style={{ fontSize: 76, fontWeight: 700, color: '#000', lineHeight: 1.05 }}>{`${SITE_TAGLINE}.`}</div>
            <div style={{ marginTop: 18, fontSize: 32, color: '#444' }}>
              Hacé una pregunta de sí o no. Cinco filósofos votan.
            </div>
            <div style={{ display: 'flex', marginTop: 36, alignItems: 'center' }}>
              <div
                style={{
                  display: 'flex',
                  padding: '6px 22px',
                  border: '4px solid #0033aa',
                  color: '#0033aa',
                  fontSize: 44,
                  fontWeight: 700,
                }}
              >
                SÍ
              </div>
              <div
                style={{
                  display: 'flex',
                  marginLeft: 18,
                  padding: '6px 22px',
                  border: '4px solid #cc0000',
                  color: '#cc0000',
                  fontSize: 44,
                  fontWeight: 700,
                }}
              >
                NO
              </div>
            </div>
            <div style={{ display: 'flex', marginTop: 28, fontSize: 28, color: '#555' }}>{MEMBERS.join('  ·  ')}</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
