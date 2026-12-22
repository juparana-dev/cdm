import { chromium } from 'playwright';
export const url = process.env.CDM_PREVIEW ?? 'http://127.0.0.1:4178/cdm/apresentacao/';
export const launch = () => chromium.launch();
export const stage = (page) => page.locator('#stage');
export async function waitStep(page, step) {
  await page.waitForFunction((expected) => {
    const { step, busy } = document.querySelector('#stage').dataset;
    return +step === expected && busy === 'false';
  }, step, { timeout: 4000 });
}
export const errorsOn = (page) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => { if (response.status() >= 400) errors.push(response.url()); });
  return errors;
};
