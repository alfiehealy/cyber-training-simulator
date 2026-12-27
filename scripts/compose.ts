import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { settle } from './screens';

export const dataUrl = (type: string, content: Buffer) =>
  `data:${type};base64,${content.toString('base64')}`;

export const png = (content: Buffer) => dataUrl('image/png', content);

export const logo = (height: number) => `
  <svg width="${height * 1.5}" height="${height}" viewBox="0 0 42 28" fill="none">
    <path d="M21 5.05a11.5 11.5 0 0 1 0 17.9 11.5 11.5 0 0 1 0-17.9Z" fill="#ffd83d" />
    <circle cx="14" cy="14" r="11.5" stroke="#f1f6f5" stroke-width="2.4" />
    <circle cx="28" cy="14" r="11.5" stroke="#f1f6f5" stroke-width="2.4" />
  </svg>`;

interface Composition {
  path: string;
  size: [width: number, height: number];
  body: string;
  /** Twice the size in pixels, for images that will be looked at closely. */
  sharp?: boolean;
}

/** Lays real captures of the app out on a plain background, using the app's own type and colours. */
export async function compose(page: Page, { path, size, body, sharp = false }: Composition) {
  const [width, height] = size;
  const font = await readFile(
    'node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2',
  );
  await page.setViewportSize({ width, height });
  await page.goto('about:blank');
  await page.setContent(`
    <style>
      @font-face { font-family: Atkinson; font-weight: 200 800; src: url(${dataUrl('font/woff2', font)}); }
      * { box-sizing: border-box; margin: 0; }
      body { position: relative; width: ${width}px; height: ${height}px; overflow: hidden;
        background: #0d2b2f; color: #f1f6f5; font-family: Atkinson; }
      img { display: block; border-radius: 6px; }
      h1 { font-weight: 680; letter-spacing: -0.02em; line-height: 1.08; }
      p { color: #a9bebf; line-height: 1.4; }
      .name { display: flex; align-items: center; gap: 14px; color: #f1f6f5; font-weight: 650; }
      .phone { overflow: hidden; border: 9px solid #04171a; border-radius: 38px; background: #04171a;
        box-shadow: 0 18px 40px rgb(0 0 0 / 35%); }
      .phone img { width: 100%; border-radius: 28px; }
    </style>${body}`);
  await settle(page);
  await page.screenshot({ path, scale: sharp ? 'device' : 'css' });
}
