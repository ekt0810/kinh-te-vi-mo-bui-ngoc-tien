const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const baseURL = process.env.CLASSROOM_URL || 'https://ekt0810.github.io/kinh-te-vi-mo-bui-ngoc-tien/';
let browser;
before(async () => {
  browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || undefined});
});
after(async () => { await browser?.close(); });

async function openClass(t, path = './', options = {}) {
  const context = await browser.newContext({baseURL, viewport:{width:390,height:844}, ...options});
  const page = await context.newPage();
  const issues = [];
  page.on('pageerror', error => issues.push(error.message));
  page.on('response', res => {
    if (res.status() >= 400 && !res.url().endsWith('favicon.ico')) issues.push(res.status()+' '+res.url());
  });
  t.after(async () => { await context.close(); assert.deepEqual(issues, []); });
  await page.goto(path, {waitUntil:'domcontentloaded'});
  return page;
}

const surfaces = [
  ['Trang chủ', './'], ['Sổ tay', 'huong-dan-hoc.html'], ['Bài giảng', 'quan-tri.html#c2'],
  ['Video tổng ôn','tong-on.html'], ['Thẻ ôn tập','Tram-on-tap.html'],
  ['Đề trắc nghiệm','de-trac-nghiem.html'], ['Nguồn ảnh','nguon-anh.html']
];

test('Mỗi bài có lời động viên riêng và lời chúc thi ở cuối tuần', async t => {
  const page=await openClass(t,'quan-tri.html');
  const units=page.locator('section.unit');
  const chapterNotes=await units.locator('.lesson-note').allTextContents();
  assert.equal(chapterNotes.length,7);
  assert.equal(new Set(chapterNotes).size,7);
  await page.locator('.unit-nav a[href="#c6"]').click();
  await page.locator('#c6 .lesson-note').waitFor({state:'visible'});
  await page.goto('huong-dan-hoc.html#loi-chuc');
  assert.equal(await page.locator('section[id^="ngay-"] .lesson-note').count(),7);
  const wish=await page.locator('#loi-chuc').innerText();
  assert.match(wish,/chúc bạn thi tốt/i);
  assert.match(wish,/vết thương ở chân bạn mau lành/i);
  await page.goto('./#hoan-thanh-1');
  const dailyNote=page.locator('#hoan-thanh-1 + .lesson-note');
  assert.equal(await dailyNote.isVisible(),false);
  await page.locator('#hoan-thanh-1 input').check();
  await dailyNote.waitFor({state:'visible'});
  await page.reload();
  await dailyNote.waitFor({state:'visible'});
});

test('Lời nhắn khi hết video bổ trợ đổi theo bài đang phát', async t => {
  const page=await openClass(t,'./#video-can-bang');
  const player=page.locator('#lesson-video');
  const note=page.locator('#clip-note');
  const clips=page.locator('.playlist [data-clip]');
  const seen=new Set();
  for (const clip of await clips.all()) {
    await clip.click();
    await page.waitForFunction(slug => document.querySelector('#lesson-video').src.includes('/'+slug+'.mp4'),await clip.getAttribute('data-clip'));
    assert.equal(await note.textContent(),'');
    await player.evaluate(async el => { el.muted=true; await el.play(); el.currentTime=el.duration-.2; });
    await page.waitForFunction(()=>document.querySelector('#clip-note').textContent.length>0);
    const message=await note.textContent();
    assert.equal(message,await clip.getAttribute('data-note'));
    seen.add(message);
  }
  assert.equal(seen.size,5);
});
for (const [title, path] of surfaces) {
  test(title+' hiển thị ở bốn kích thước, điều hướng được bằng bàn phím', async t => {
    const page=await openClass(t,path);
    const menu=page.getByRole('button',{name:'Menu',exact:true});
    const nav=page.locator('#class-nav');
    for (const width of [320,390,768,1280]) {
      await page.setViewportSize({width,height:844});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Tràn ngang ở '+width);
      if (width<=740) {
        await menu.focus();
        await menu.press('Enter');
        await nav.waitFor({state:'visible'});
        assert.equal(await nav.getByRole('link').count(),5);
        await page.keyboard.press('Tab');
        assert(await nav.locator('a:first-child').evaluate(el=>el===document.activeElement));
        await page.keyboard.press('Escape');
        await nav.waitFor({state:'hidden'});
        assert(await menu.evaluate(el=>el===document.activeElement));
      } else {
        await nav.waitFor({state:'visible'});
        assert.equal(await menu.isVisible(),false);
      }
    }
  });
}

test('Người mới xem bài mở đầu, tua và đọc phụ đề tiếng Việt', async t => {
  const page=await openClass(t);
  await page.locator('#resume-link').click();
  const v=page.locator('#opening-video');
  await page.locator('.opening-marks a[aria-current="time"]').waitFor();
  const mark=page.locator('.opening-marks a').last();
  const start=Number(await mark.getAttribute('data-time'));
  await mark.click();
  await page.waitForFunction(start=> {
    const el=document.querySelector('#opening-video');
    return el && !el.paused && el.currentTime>=start && el.currentTime<start+3 &&
      !el.seeking && el.textTracks[0]?.activeCues?.length;
  },start);
  assert.equal(await v.evaluate(el=>el.textTracks[0].language),'vi');
  const duration=await v.evaluate(el=>el.duration);
  assert(duration>80 && duration<95);
  const seconds=Math.round(duration);
  assert((await page.locator('.opening-player figcaption').innerText()).includes(
    Math.floor(seconds/60)+' phút '+seconds%60+' giây'));
});

test('Đánh dấu ngày học rồi tải lại mở đúng buổi tiếp theo', async t => {
  const page=await openClass(t,'./#hoan-thanh-1');
  await page.locator('#hoan-thanh-1 input').check();
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('#resume-count').textContent==='1/7 ngày');
  await page.locator('#resume-link').click();
  assert.equal(new URL(page.url()).hash,'#ngay-2');
});

test('Sổ tay báo đúng ô sai, giữ phép tính âm và xác nhận khi sửa đúng', async t => {
  const page=await openClass(t,'huong-dan-hoc.html#tu-luyen-3');
  const form=page.locator('[data-practice="firm"]');
  const fields=form.locator('input');
  await fields.first().fill('5');
  await fields.last().fill('11');
  await form.getByRole('button').click();
  assert.equal(await fields.last().getAttribute('aria-invalid'),'true');
  await fields.last().fill('−11');
  await form.getByRole('button').click();
  assert.match(await form.getByRole('status').innerText(),/^Đúng/);
});

test('Chọn chương theo liên kết, chuyển chương và quay lại', async t => {
  const page=await openClass(t,'quan-tri.html#c3');
  const selected=page.locator('.unit-nav [aria-current]');
  await page.locator('#c3').waitFor();
  assert.equal(await selected.getAttribute('href'),'#c3');
  await page.locator('.unit-nav a[href="#c5"]').click();
  await page.locator('#c5').waitFor();
  assert.equal(await page.locator('.unit:visible').count(),1);
  await page.goBack();
  await page.locator('#c3').waitFor();
  assert.equal(await selected.getAttribute('href'),'#c3');
});

test('Thẻ ôn lật được bằng phím và lưu số thẻ đã thuộc', async t => {
  const page=await openClass(t,'Tram-on-tap.html');
  const card=page.locator('#card');
  await card.press('Space');
  assert.equal(await card.getAttribute('aria-expanded'),'true');
  assert(await page.locator('#cardFormula').isVisible());
  await page.locator('#known').click();
  assert.equal(await card.getAttribute('aria-expanded'),'false');
  await page.reload();
  assert.equal(await page.locator('#knownCount').innerText(),'1/12');
});

test('Đồng hồ chạy, tạm dừng rồi đặt lại đúng thời lượng', async t => {
  const page=await openClass(t,'Tram-on-tap.html');
  await page.locator('[data-panel="timer"]').click();
  await page.locator('[data-minutes="8"]').click();
  await page.clock.install();
  await page.locator('#toggleTimer').click();
  await page.clock.runFor(2000);
  await page.locator('#toggleTimer').click();
  const paused=await page.locator('#clock').innerText();
  assert.match(paused,/^07:5[78]$/);
  await page.clock.runFor(2200);
  assert.equal(await page.locator('#clock').innerText(),paused);
  await page.locator('#resetTimer').click();
  assert.equal(await page.locator('#clock').innerText(),'08:00');
});

test('Sổ lỗi và danh sách ôn được lưu qua lần mở sau', async t => {
  const page=await openClass(t,'Tram-on-tap.html');
  await page.locator('[data-panel="plan"]').click();
  await page.locator('[data-check="2"]').check();
  await page.locator('[data-panel="mistakes"]').click();
  await page.locator('#mistakeError').fill('Nhầm chi phí biên và chi phí bình quân.');
  await page.locator('#saveMistake').click();
  await page.reload();
  assert.equal(await page.locator('[data-check="2"]').isChecked(),true);
  assert.match(await page.locator('#mistakeError').inputValue(),/chi phí biên/);
});

test('Đếm câu đã làm, đổi đáp án, giữ bản nháp riêng cho đề A và B', async t => {
  const page=await openClass(t,'de-trac-nghiem.html');
  const count=page.locator('#answered-progress');
  await page.locator('input[name=q0]').nth(2).check();
  await page.locator('input[name=q0]').nth(1).check();
  assert.equal(await count.evaluate(el=>el.value),1);
  await page.locator('#paper button').click();
  assert.equal(await page.locator('.mcq-explain').count(),0);
  await page.locator('.exam-links a[href="#B"]').click();
  await page.waitForFunction(()=>document.querySelector('#answered-progress').value===0);
  await page.locator('input[name=q2]').nth(0).check();
  await page.locator('.exam-links a[href="#A"]').click();
  await page.reload();
  assert(await page.locator('input[name=q0]').nth(1).isChecked());
  assert.equal(await count.evaluate(el=>el.value),1);
});

test('Chấm đề A đủ 18 câu, trả lời đúng 11 câu thì được 6,11/10', async t => {
  const page=await openClass(t,'de-trac-nghiem.html#A');
  const keys=[1,2,3,0,2,1,2,3,0,1,3,2,0,1,2,0,3,1];
  for (const [i,k] of keys.entries()) {
    await page.locator('input[name=q'+i+']').nth(i<11?k:(k+1)%4).check();
  }
  await page.getByRole('button',{name:'Chấm đề A'}).click();
  assert.match(await page.locator('#report').innerText(),/6,11\/10/);
  assert.equal(await page.locator('#report li').count(),6);
  assert.equal(await page.locator('.mcq-explain').count(),18);
  await page.reload();
  assert.equal(await page.locator('#paper input:disabled').count(),72);
  await page.getByRole('button',{name:'Làm lại đề A'}).click();
  assert.equal(await page.locator('#answered-progress').evaluate(el=>el.value),0);
});

test('Menu vẫn có các liên kết học khi JavaScript bị tắt', async t => {
  const page=await openClass(t,'./',{javaScriptEnabled:false});
  const nav=page.getByRole('navigation',{name:'Điều hướng lớp học'});
  assert(await nav.isVisible());
  await nav.getByRole('link',{name:'Sổ tay'}).click();
  await page.locator('.opening-transcript summary').waitFor({state:'visible'});
});

test('Học đủ bảy ngày thì nút học tiếp dẫn sang đề luyện', async t => {
  const page=await openClass(t);
  for (let day=1;day<=7;day++) {
    const item=page.locator('#lo-trinh .day').nth(day-1);
    if (!await item.evaluate(el=>el.open)) await item.locator(':scope > summary').click();
    await item.locator('.day-check input').check();
  }
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('#resume-progress').value===7);
  await page.locator('#resume-link').click();
  await page.getByRole('button',{name:'Chấm đề A'}).waitFor();
  assert.equal(await page.locator('#paper fieldset').count(),18);
});

test('Trình duyệt chặn lưu trữ vẫn cho ghi tiến độ trong lần học hiện tại', async t => {
  const page=await openClass(t);
  await page.addInitScript(() => Object.defineProperty(window,'localStorage',{
    get(){throw new DOMException('Storage disabled','SecurityError');}
  }));
  await page.reload();
  await page.locator('#hoan-thanh-1 input').check();
  assert.match(await page.locator('#week-progress').innerText(),/1\/7.*lần mở trang này/);
  await page.goto('Tram-on-tap.html');
  await page.locator('#known').click();
  assert.equal(await page.locator('#knownCount').innerText(),'1/12');
});

test('Trạm nhúng trong OpenMAIC lật thẻ và chuyển chế độ', async t => {
  const page=await openClass(t,'lop-hoc.html#scene-24');
  await page.getByRole('button',{name:'Phát lớp học',exact:true}).first().click();
  const frame=page.frameLocator('iframe');
  await frame.locator('#card').press('Enter');
  assert.equal(await frame.locator('#card').getAttribute('aria-expanded'),'true');
  await frame.locator('#known').click();
  assert.equal(await frame.locator('#knownCount').innerText(),'1/12');
  await frame.locator('[data-panel="timer"]').click();
  await frame.locator('[data-minutes="8"]').click();
  assert.equal(await frame.locator('#clock').innerText(),'08:00');
});

test('Menu giữ trạng thái mở khi trang tải xong ảnh chậm', async t => {
  const page=await openClass(t);
  let releaseImage;
  const gate=new Promise(resolve=>{releaseImage=resolve});
  await page.route('**/c1-canh.jpg*',async route=>{
    await gate;
    await route.continue();
  });
  try {
    await page.goto('nguon-anh.html',{waitUntil:'domcontentloaded'});
    await page.locator('.menu-toggle').click();
    assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');
  } finally {
    releaseImage();
  }
  await page.waitForLoadState('load');
  assert(await page.locator('#class-nav').isVisible());
  await page.locator('#class-nav').getByRole('link',{name:'Sổ tay'}).click();
  await page.locator('#opening-video').waitFor();
});
