// Shared look for the generated icons and the link preview image.
export const NAVY = '#1a1a66';
export const NAVY_LIGHT = '#2b2b8c';

/** The council's seal: a Σ in white on navy. Scales with `size`. */
export function Seal({ size }: { size: number }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(${NAVY_LIGHT}, ${NAVY})`,
        color: '#fff',
        fontSize: size * 0.72,
        fontWeight: 700,
        lineHeight: 1,
      }}
    >
      Σ
    </div>
  );
}
