const key = 'microeconomics.week.v1';
const checks = [...document.querySelectorAll('#lo-trinh [data-day]')];
const status = document.querySelector('#week-progress');
const topics = ['Tìm giá cân bằng', 'Tách hai giá sau thuế', 'Tính chi phí và lãi, lỗ',
  'Chọn giỏ hàng', 'Tìm giá độc quyền', 'Làm đề A và chữa bài', 'Sửa lỗi và thử đề B'];
let stored = [];
let canSave = true;
try {
  const value = JSON.parse(localStorage.getItem(key) ?? '[]');
  if (Array.isArray(value)) stored = value;
} catch {
  canSave = false;
}

function showProgress() {
  const count = checks.filter(check => check.checked).length;
  status.textContent = `Đã hoàn thành ${count}/${checks.length} ngày.` +
    (canSave ? ' Tiến độ lưu trên trình duyệt này.' : ' Tiến độ được giữ trong lần mở trang này.');
  status.hidden = false;
  const next = checks.find(check => !check.checked);
  const day = Number(next?.dataset.day);
  const link = document.querySelector('#resume-link');
  document.querySelector('#resume-count').textContent = count + '/7 ngày';
  document.querySelector('#resume-progress').value = count;
  document.querySelector('#resume-label').textContent = next ? 'Buổi học tiếp theo' : 'Hoàn thành lộ trình';
  document.querySelector('#resume-title').textContent = next ? 'Ngày ' + day + ' · ' + topics[day - 1] : 'Tiên đã học đủ 7 ngày';
  link.href = next ? 'huong-dan-hoc.html#ngay-' + day : 'de-trac-nghiem.html';
  link.textContent = next ? (count ? 'Học tiếp ngày ' : 'Bắt đầu ngày ') + day + ' →' : 'Xem lại đề thi thử →';
  if (day === 1 && count === 0) {
    document.querySelector('#resume-title').textContent = 'Kinh tế vi mô là gì?';
    link.href = 'huong-dan-hoc.html#mo-dau';
    link.textContent = 'Xem video mở đầu · 1 phút 31 giây →';
  }
}

for (const check of checks) {
  check.checked = stored.includes(check.dataset.day);
  check.addEventListener('change', () => {
    const completed = checks.filter(item => item.checked).map(item => item.dataset.day);
    try {
      localStorage.setItem(key, JSON.stringify(completed));
      canSave = true;
    } catch {
      canSave = false;
    }
    showProgress();
  });
}
showProgress();

function openCompletionBox() {
  if (!/^#hoan-thanh-[1-7]$/.test(location.hash)) return;
  const label = document.querySelector(location.hash);
  label.closest('.day').open = true;
  label.scrollIntoView();
}

window.addEventListener('hashchange', openCompletionBox);
openCompletionBox();
