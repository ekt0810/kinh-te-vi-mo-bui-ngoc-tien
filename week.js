const key = 'microeconomics.week.v1';
const checks = [...document.querySelectorAll('#lo-trinh [data-day]')];
const status = document.querySelector('#week-progress');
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
