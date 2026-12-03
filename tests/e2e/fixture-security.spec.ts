import { test, expect } from '@playwright/test';
import { get } from 'node:http';

test('renders raw request paths as title text', async ({ page }) => {
  const route = '/</title><script>window.fixtureXss=true</script><title>&lt;';
  const html = await new Promise<string>((resolve, reject) => {
    get({ hostname: '127.0.0.1', port: 4173, path: route }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => (body += chunk));
      response.on('end', () => resolve(body));
      response.on('error', reject);
    }).on('error', reject);
  });
  await page.setContent(html);
  expect(await page.title()).toBe(`${route} fixture`);
  expect(await page.evaluate(() => 'fixtureXss' in window)).toBe(false);
  await expect(page.locator('script')).toHaveCount(1);
  await page.getByRole('button', { name: 'Add paragraph' }).click();
  await expect(page.getByText('Dynamically inserted content.')).toBeVisible();
});
