// Проверка серверного режима (api.js) на поддельном Supabase: код из письма, вход, сообщения между двумя людьми
const {test, expect} = require('@playwright/test');
const fs = require('node:fs'), path = require('node:path');
const fake = fs.readFileSync(path.join(__dirname, 'fake-supabase.js'), 'utf8');
test.beforeEach(async ({context}) => {
  await context.route('**/config.js', r => r.fulfill({contentType:'text/javascript', body:"window.ORDO_CONFIG={supabaseUrl:'https://fake.supabase.co',supabaseAnonKey:'anon'}"}));
  await context.route('**/src/vendor/supabase.js', r => r.fulfill({contentType:'text/javascript', body:fake}));
});
async function signUp(page, email, name) {
  await page.goto('/#register');
  await page.fill('#r-name', name); await page.fill('#r-email', email);
  await page.fill('#r-pw', 'password1'); await page.fill('#r-pw2', 'password1');
  await page.selectOption('#r-uni', 'ala'); await page.selectOption('#r-fac', 'ala-eng'); await page.selectOption('#r-prog', 'Computer Science');
  await page.click('button[type=submit]');
  await expect(page).toHaveURL(/#verify/);
  await page.fill('#v-code', '000000'); await page.click('form[data-form=verify] button[type=submit]');
  await expect(page.locator('.note.err')).toContainText('Код');
  await page.fill('#v-code', '123456'); await page.click('form[data-form=verify] button[type=submit]');
  await expect(page).toHaveURL(/#onboard/);
  await page.click('[data-a=onbSkip]');
}
test('регистрация с кодом из письма, выход и вход', async ({page}) => {
  await signUp(page, 'aibek@alatoo.edu.kg', 'Айбек Тестов');
  await page.goto('/#settings'); await expect(page.locator('body')).toContainText('Почта подтверждена кодом');
  await page.click('[data-a=logout]');
  await page.goto('/#login'); await page.fill('#l-email', 'aibek@alatoo.edu.kg'); await page.fill('#l-pw', 'password1'); await page.click('button[type=submit]');
  await expect(page).toHaveURL(/#home/);
});
test('два студента: заявка и сообщение доходят через сервер', async ({page}) => {
  await signUp(page, 'tutor@alatoo.edu.kg', 'Жаннат Репетитор');
  await page.goto('/#tutor-setup'); await page.click('[data-a=pickT][data-v="tutor:db"]');
  await page.fill('#t-price', '300'); await page.fill('#t-about', 'Объясняю базы данных на понятных примерах');
  await page.click('[data-a=tutorSave][data-v=publish]'); await page.waitForTimeout(1200);
  await page.goto('/#settings'); await page.click('[data-a=logout]');
  await signUp(page, 'student@alatoo.edu.kg', 'Quin Студент');
  await page.goto('/#tutors'); await page.waitForTimeout(300);
  const card = page.locator('.tcard2', {hasText:'Жаннат Репетитор'}); await expect(card).toBeVisible();
  await card.locator('a', {hasText:'Подробнее'}).click();
  await page.click('form[data-form=lesson] button[type=submit]');
  await page.goto('/#settings'); await page.click('[data-a=logout]');
  await page.goto('/#login'); await page.fill('#l-email', 'tutor@alatoo.edu.kg'); await page.fill('#l-pw', 'password1'); await page.click('button[type=submit]');
  await page.waitForTimeout(800); await page.goto('/#chats'); await page.click('[data-a=chatTab][data-v=req]');
  const rq = page.locator('.rq', {hasText:'Quin Студент'});
  await expect(rq).toContainText('Database Systems');
  await rq.locator('[data-a=reqAcc]').click();
  await expect(page.locator('.rq', {hasText:'Quin Студент'}).locator('.tag').first()).toContainText('принята');
});
test('ссылка из письма: сброс пароля и устаревшая ссылка', async ({page}) => {
  await signUp(page, 'link@alatoo.edu.kg', 'Линк Тестов');
  await page.goto('/#access_token=x&refresh_token=y&type=recovery'); await page.reload();
  await expect(page).toHaveURL(/#newpw$/);
  await page.fill('#np-pw', 'newpass22'); await page.click('form[data-form=newpw] button[type=submit]');
  await expect(page).toHaveURL(/#home/);
  await page.goto('/#settings'); await page.click('[data-a=logout]');
  await page.goto('/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'); await page.reload();
  await expect(page.locator('#toast')).toContainText('устарела');
  await expect(page).not.toHaveURL(/error/);
  await page.goto('/#login'); await page.fill('#l-email', 'link@alatoo.edu.kg'); await page.fill('#l-pw', 'newpass22'); await page.click('button[type=submit]');
  await expect(page).toHaveURL(/#home/);
});
