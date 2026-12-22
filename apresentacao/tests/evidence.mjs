import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { url, launch, waitStep } from './browser.mjs';

const dir = resolve(process.env.CDM_EVIDENCE ?? '../evidence-executiva');
await mkdir(dir, { recursive: true });
const browser = await launch();
try {
  for (const [width, height] of [[1366, 768], [1920, 1080], [2560, 1440]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    for (let index = 0; index < 8; index++) {
      const frame = new URL(url);
      frame.searchParams.set('etapa', String(index));
      await page.goto(frame.href);
      await waitStep(page, index);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: resolve(dir, width + 'x' + height + '-estado-' + (index + 1) + '.png') });
    }
    await page.close();
  }
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    recordVideo: { dir, size: { width: 1366, height: 768 } }
  });
  const page = await context.newPage();
  const movie = page.video();
  await page.goto(url);
  await waitStep(page, 0);
  for (let index = 1; index < 8; index++) {
    await page.keyboard.press('ArrowRight');
    await waitStep(page, index);
    await page.waitForTimeout(580);
  }
  await page.keyboard.press('ArrowLeft');
  await waitStep(page, 6);
  await page.waitForTimeout(750);
  const panelPromise = page.waitForEvent('popup');
  await page.keyboard.press('Shift+s');
  const panel = await panelPromise;
  await panel.getByRole('heading', { name: 'Faturamento e notas fiscais' }).waitFor();
  await panel.frameLocator('#preview').locator('#stage[data-step="7"]').waitFor();
  await panel.screenshot({ path: resolve(dir, 'modo-apresentador.png') });
  await context.close();
  await movie.saveAs(resolve(dir, 'coreografia.webm'));
  await movie.delete();
  await panel.video()?.delete();
  console.log(dir);
} finally { await browser.close(); }
