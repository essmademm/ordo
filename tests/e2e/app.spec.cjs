const {test, expect} = require('@playwright/test');
const noOverflow = async page => expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBeTruthy();

async function register(page, email = 'test.student@alatoo.edu.kg') {
  await page.goto('/#register');
  await page.fill('#r-name', 'Тест Студентов');
  await page.fill('#r-email', email);
  await page.fill('#r-pw', 'password1'); await page.fill('#r-pw2', 'password1');
  await page.selectOption('#r-uni', 'ala'); await page.selectOption('#r-fac', 'ala-eng'); await page.selectOption('#r-prog', 'Software Engineering');
  await page.click('button[type=submit]');
  await expect(page).toHaveURL(/#onboard/);
}

test('стартовый экран и переключение языка', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Учёба');
  await page.click('[data-a=lang][data-v=en]');
  await expect(page.locator('h1')).toContainText('study');
  await noOverflow(page);
});

test('весь интерфейс переводится на английский и кыргызский', async ({page}) => {
  await page.goto('/');
  await page.click('[data-a=lang][data-v=en]'); await page.click('[data-a=demo]');
  await expect(page.locator('h1')).toContainText('Hi,');
  for (const r of ['home', 'tutors', 'settings', 'chats']) {
    await page.goto('/#' + r);
    const nav = await page.locator('.side, .tabbar, nav').first().innerText().catch(() => '');
    expect(nav.replace(/Айбек Асанов|АА/g, '')).not.toMatch(/[А-Яа-я]/);
  }
  await page.goto('/#settings'); await expect(page.locator('body')).toContainText('Plans');
  await page.click('[data-a=lang][data-v=ky]');
  await expect(page.locator('body')).toContainText('Тарифтер');
});

test('регистрация принимает только почту Ala-Too и проверяет пароль', async ({page}) => {
  await page.goto('/#register');
  await page.fill('#r-name', 'Тест'); await page.fill('#r-email', 'test@gmail.com'); await page.fill('#r-pw', '123'); await page.fill('#r-pw2', '123');
  await page.click('button[type=submit]');
  await expect(page.locator('.ferr').first()).toContainText('Ala-Too');
  await expect(page.locator('.ferr')).toContainText(['Пароль']);
});

test('регистрация → предметы → рекомендация репетитора на главной', async ({page}) => {
  await register(page);
  await page.click('[data-a=pickT][data-v="onb:calc"]');
  await page.click('[data-a=onbDone]');
  await expect(page.locator('.hfeat')).toContainText('Calculus');
  await noOverflow(page);
});

test('заявка репетитору, ответ, отзыв после занятия', async ({page}) => {
  await register(page); await page.click('[data-a=onbSkip]');
  await page.goto('/#tutor-t2');
  await page.click('form[data-form=lesson] button[type=submit]');
  await expect(page.locator('.tag', {hasText:'Заявка отправлена'})).toBeVisible();
  await page.waitForTimeout(5000);
  await page.goto('/#chats'); await page.click('[data-a=chatTab][data-v=req]');
  await page.click('[data-a=reqDone]'); await page.click('a[href^="#review-"]');
  await page.click('label[for=rt5]'); for (const q of ['q1', 'q2', 'q3']) await page.click(`input[name=${q}][value="1"]`);
  await page.click('button[type=submit]');
  await expect(page).toHaveURL(/#tutor-t2/);
  await expect(page.locator('.rv')).toHaveCount(3);
});

test('сохранённое остаётся после выхода и входа', async ({page}) => {
  await register(page); await page.click('[data-a=onbSkip]');
  await page.goto('/#tutor-t1'); await page.click('[data-a=toggleSave][data-v="tutor:t1"]');
  await page.goto('/#settings'); await page.click('[data-a=logout]');
  await page.goto('/#login'); await page.fill('#l-email', 'test.student@alatoo.edu.kg'); await page.fill('#l-pw', 'wrong-pass1'); await page.click('button[type=submit]');
  await expect(page.locator('.note.err')).toContainText('Неверная');
  await page.fill('#l-pw', 'password1'); await page.click('button[type=submit]');
  await page.reload(); await page.goto('/#saved');
  await expect(page.locator('.svrow')).toHaveCount(1);
});

test('поиск по всей платформе', async ({page}) => {
  await register(page); await page.click('[data-a=onbSkip]');
  await page.goto('/#search'); await page.fill('#sq', 'database');
  await expect(page.locator('#sr')).toContainText('Database Systems');
});

test('все разделы открываются без ошибок и без горизонтальной прокрутки', async ({page}) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await register(page); await page.click('[data-a=onbSkip]');
  for (const r of ['home', 'tutors', 'swap', 'opps', 'events', 'market', 'teams', 'friends', 'abroad', 'saved', 'chats', 'notifs', 'profile', 'tutor-setup', 'settings', 'stats', 'search']) {
    await page.goto('/#' + r); await page.waitForTimeout(150); await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('PWA: манифест и service worker доступны', async ({request}) => {
  const m = await (await request.get('/manifest.webmanifest')).json();
  expect(m.display).toBe('standalone'); expect(m.icons.length).toBeGreaterThan(1);
  expect((await request.get('/sw.js')).ok()).toBeTruthy();
});
