import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { url, launch, waitStep, errorsOn, stage } from './browser.mjs';

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });
const settle = () => new Promise((resolve) => setTimeout(resolve, 265));

test('três cenas, doze estados e ida e volta com setas e passador', async () => {
  const page = await browser.newPage();
  try {
    const errors = errorsOn(page);
    await page.goto(url);
    assert.equal(await page.locator('#stage .scene').count(), 3);
    assert.equal(await page.getByRole('img', { name: 'Juparanã' }).isVisible(), true);
    assert.equal(await page.locator('.governance img').count(), 1);
    assert.equal(await page.locator('.flow-item').count(), 4);
    for (let i = 1; i < 12; i++) {
      await page.keyboard.press(i % 2 ? 'PageDown' : 'ArrowRight');
      await waitStep(page, i);
      assert.equal(await page.locator('#scope').getAttribute('aria-hidden'), String(i < 4 || i >= 8));
      assert.equal(await page.locator('#value').getAttribute('aria-hidden'), String(i < 8));
      if (i >= 8) {
        assert.equal(await page.locator('.gains li:visible').count(), i === 8 ? 1 : 3);
        assert.equal(await page.locator('.audience').isVisible(), i >= 10);
        assert.equal(await page.locator('.steps').isVisible(), i === 11);
      }
      assert.equal(await page.locator('#concept').getAttribute('aria-hidden'), String(i >= 4));
      if (i === 1) assert.equal(await page.getByText('Solicitação', { exact: true }).isVisible(), false);
      if (i === 2) {
        assert.equal(await page.locator('.flow-bracket').isVisible(), true);
        assert.equal(await page.locator('.endpoint').isVisible(), false);
      }
      if (i === 3) assert.equal(await page.locator('.endpoint').isVisible(), true);
      if (i === 4 || i === 5) assert.equal(await page.locator('.scope-next').isVisible(), false);
      if (i === 5) assert.equal(await page.locator('#scope .scope-limit').isVisible(), true);
      if (i === 6) assert.equal(await page.locator('.scope-next').isVisible(), true);
      await settle();
    }
    await page.keyboard.press('ArrowDown');
    await waitStep(page, 11);
    for (let i = 10; i >= 0; i--) {
      await page.keyboard.press(i % 2 ? 'PageUp' : 'ArrowLeft');
      await waitStep(page, i);
      if (i === 1) assert.equal(await page.getByText('Solicitação', { exact: true }).isVisible(), false);
      if (i === 2) {
        assert.equal(await page.locator('.flow-bracket').isVisible(), true);
        assert.equal(await page.locator('.endpoint').isVisible(), false);
      }
      if (i === 3) assert.equal(await page.locator('.endpoint').isVisible(), true);
      if (i === 4 || i === 5) assert.equal(await page.locator('.scope-next').isVisible(), false);
      if (i === 5) assert.equal(await page.locator('#scope .scope-limit').isVisible(), true);
      if (i === 6) assert.equal(await page.locator('.scope-next').isVisible(), true);
      await settle();
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('inversão em curso, antirrepetição, pausa, tela preta e tela cheia', async () => {
  const page = await browser.newPage();
  try {
    await page.goto(url);
    await waitStep(page, 0);
    await page.keyboard.down('ArrowRight');
    await page.keyboard.down('ArrowRight');
    await page.keyboard.up('ArrowRight');
    await page.waitForFunction(() => document.querySelector('#stage').dataset.busy === 'true');
    await page.keyboard.press('ArrowLeft');
    await waitStep(page, 0);
    await settle();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    assert.equal(await stage(page).getAttribute('data-paused'), 'true');
    await page.waitForTimeout(850);
    assert.equal(await stage(page).getAttribute('data-step'), '0');
    assert.equal(await stage(page).getAttribute('data-busy'), 'true');
    await page.keyboard.press('p');
    await waitStep(page, 1);
    await page.keyboard.press('b');
    assert.equal(await page.locator('#blackout').isVisible(), true);
    await page.keyboard.press('PageDown');
    assert.equal(await page.locator('#blackout').isVisible(), false);
    await waitStep(page, 1);
    await page.keyboard.press('f');
    await page.waitForFunction(() => !!document.fullscreenElement);
    await page.waitForTimeout(230);
    await page.keyboard.press('f');
    await page.waitForFunction(() => !document.fullscreenElement);
    await page.keyboard.press('Shift+Home');
    await waitStep(page, 0);
  } finally { await page.close(); }
});

test('modo apresentador sincroniza notas, prévia e controles', async () => {
  const page = await browser.newPage();
  try {
    await page.goto(url);
    const popupPromise = page.waitForEvent('popup');
    await page.keyboard.press('Shift+s');
    const panel = await popupPromise;
    const errors = errorsOn(panel);
    await panel.getByRole('heading', { name: 'Abertura' }).waitFor();
    assert.equal(await page.locator('#presenter').isVisible(), false);
    await panel.frameLocator('#preview').locator('#stage[data-step="1"]').waitFor();
    await panel.getByRole('button', { name: 'Avançar' }).click();
    await waitStep(page, 1);
    await panel.getByRole('heading', { name: 'Apresentação do CDM' }).waitFor();
    await panel.getByRole('button', { name: 'Tela preta' }).click();
    await page.locator('#blackout').waitFor();
    assert.equal(await panel.locator('#blackout').isVisible(), false);
    await panel.getByRole('button', { name: 'Reiniciar' }).click();
    await waitStep(page, 0);
    assert.deepEqual(errors, []);
  } finally { await page.context().close(); }
});

test('movimento reduzido e contingência com rede externa bloqueada', async () => {
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
  try {
    const external = [];
    await page.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === new URL(url).origin) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    await page.goto(url);
    await page.keyboard.press('PageDown');
    await waitStep(page, 1);
    assert.equal(await stage(page).getAttribute('data-busy'), 'false');
    assert.deepEqual(external, []);
    assert.equal(await page.locator('#stage img').evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth)), true);
    const rect = await stage(page).boundingBox();
    assert.equal(rect.width, 1024);
    assert.equal(rect.height, 576);
    assert.equal(rect.y, 96);
  } finally { await page.close(); }
});
test('palco em retrato preserva o estado ao girar e oferece avanço por toque', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  try {
    await page.goto(new URL('?etapa=3', url).href);
    assert.equal(await stage(page).getAttribute('data-layout'), 'portrait');
    const stageBg = await stage(page).evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.equal(await page.locator('html').evaluate((el) => getComputedStyle(el).backgroundColor), stageBg);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await page.getByRole('button', { name: 'Avançar' }).tap();
    await waitStep(page, 4);
    await page.waitForTimeout(270);
    await page.getByRole('button', { name: 'Voltar' }).tap();
    await waitStep(page, 3);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForFunction(() => document.querySelector('#stage').dataset.layout === 'landscape');
    await waitStep(page, 3);
  } finally { await page.close(); }
});

test('terceira cena sincroniza a prévia e encerra com a demonstração', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  try {
    await page.goto(new URL('?etapa=10', url).href);
    const popup = page.waitForEvent('popup');
    await page.keyboard.press('Shift+s');
    const panel = await popup;
    await panel.getByRole('heading', { name: 'Público' }).waitFor();
    await panel.frameLocator('#preview').locator('#stage[data-step="11"]').waitFor();
    await panel.getByRole('button', { name: 'Avançar' }).click();
    await waitStep(page, 11);
    await panel.getByText('Demonstração no CDM').waitFor();
    assert.equal(await panel.locator('#current-scene').textContent(), 'Valor para o negócio · 4/4');
    assert.match(await panel.locator('#notes').textContent(), /primeiros cadastros/);
  } finally { await page.context().close(); }
});
