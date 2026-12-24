import { ImageResponse } from 'next/og';
import { Seal } from '@/lib/brand';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(<Seal size={32} />, size);
}
