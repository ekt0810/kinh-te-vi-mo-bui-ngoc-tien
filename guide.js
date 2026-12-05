const exercises = {
  market: {
    fields: [
      ['Giá P', 22, 'Bớt 15 ở cả hai vế để được 66 = 3P.'],
      ['Lượng Q', 37, 'Thay cùng giá P vào 15 + P và 81 − 2P. Hai kết quả phải bằng nhau.']
    ],
    success: 'Đúng. Tại giá 22, cả người mua và người bán đều chọn lượng 37.'
  },
  tax: {
    fields: [
      ['Giá người bán nhận (Ps)', 13, 'Thay Pc bằng cả cụm (Ps + 9). Dấu trừ đứng trước cả ngoặc.'],
      ['Giá người mua trả (Pc)', 22, 'Người mua trả nhiều hơn người bán nhận đúng 9 cho mỗi sản phẩm.'],
      ['Lượng sau thuế (Q)', 38, 'Lấy 60 trừ giá người mua trả, hoặc lấy 12 cộng hai lần giá người bán nhận.'],
      ['Thu ngân sách', 342, 'Lấy 9 nhân với lượng giao dịch sau thuế vừa tìm.']
    ],
    success: 'Đúng. Hai giá chênh 9, lượng sau thuế giảm còn 38 và ngân sách thu 342.'
  },
  firm: {
    fields: [
      ['Sản lượng Q', 5, 'Dùng P = MC. Từ 18 = 2Q + 8, hãy trừ 8 ở hai vế trước khi chia cho 2.'],
      ['Lợi nhuận π', -11, 'Lấy 18Q trừ toàn bộ (Q² + 8Q + 36). Nếu bị lỗ, điền cả dấu âm.']
    ],
    success: 'Đúng. Lỗ 11 khi sản xuất ít hơn lỗ 36 khi đóng cửa. Giải thích thêm kết luận này trên giấy.'
  },
  basket: {
    fields: [
      ['Lượng X', 8, 'Thế Y = 1,5X vào 15X + 10Y = 240 rồi gộp các số hạng theo X.'],
      ['Lượng Y', 12, 'Lượng Y bằng 1,5 lần X. Giá Y là 10, nên kiểm tra bằng 15X + 10Y.']
    ],
    success: 'Đúng. Giỏ (8, 12) tiêu hết 240, và hữu dụng biên trên mỗi đồng đều bằng 0,8.'
  },
  monopoly: {
    fields: [
      ['Sản lượng Q', 15, 'Nhân (70 − 2Q) với Q trước khi lấy đạo hàm. MR là 70 − 4Q, sau đó cho MR = 10.'],
      ['Giá bán P', 40, 'Dùng đường cầu ban đầu P = 70 − 2Q để đọc giá người mua sẵn lòng trả.']
    ],
    success: 'Đúng. Tại Q = 15, doanh thu biên bằng 10 còn giá bán bằng 40.'
  }
};

function numberFromText(text) {
  const normalized = text.trim().replace('−', '-').replace(',', '.');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized) ? Number(normalized) : NaN;
}

function addPractice(container, exercise) {
  const form = document.createElement('form');
  form.className = 'practice';
  const fields = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = 'Kiểm tra kết quả tự làm';
  fields.append(legend);
  const inputs = exercise.fields.map(([name]) => {
    const label = document.createElement('label');
    label.textContent = name;
    const input = document.createElement('input');
    input.type = 'text';
    // A text keyboard also offers the minus sign for the loss-making firm.
    input.autocomplete = 'off';
    label.append(input);
    fields.append(label);
    return input;
  });
  const submit = document.createElement('button');
  submit.textContent = 'Kiểm tra bài';
  const feedback = document.createElement('p');
  feedback.className = 'feedback';
  feedback.setAttribute('role', 'status');
  form.append(fields, submit, feedback);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const firstError = inputs.findIndex((input, index) =>
      numberFromText(input.value) !== exercise.fields[index][1]);
    inputs.forEach(input => input.removeAttribute('aria-invalid'));
    if (firstError < 0) {
      feedback.textContent = exercise.success;
      return;
    }
    const input = inputs[firstError];
    const [name, , hint] = exercise.fields[firstError];
    input.setAttribute('aria-invalid', 'true');
    const prefix = input.value.trim() ? 'Xem lại ô' : 'Tiên hãy điền ô';
    feedback.textContent = prefix + ' “' + name + '”. ' + hint;
    input.focus();
  });
  form.addEventListener('input', () => {
    feedback.textContent = '';
    inputs.forEach(input => input.removeAttribute('aria-invalid'));
  });
  container.append(form);
}

for (const container of document.querySelectorAll('[data-practice]')) {
  addPractice(container, exercises[container.dataset.practice]);
}

const openingVideo = document.querySelector('#opening-video');
const openingMarks = [...document.querySelectorAll('.opening-marks [data-time]')];
function highlightSection() {
  const active = openingMarks.filter(link => Number(link.dataset.time) <= openingVideo.currentTime + .02).at(-1);
  for (const link of openingMarks) {
    if (link === active) link.setAttribute('aria-current', 'time');
    else link.removeAttribute('aria-current');
  }
}
for (const link of openingMarks) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openingVideo.currentTime = Number(link.dataset.time);
    openingVideo.play().catch(() => openingVideo.focus());
  });
}
if (openingVideo) {
  openingVideo.addEventListener('timeupdate', highlightSection);
  openingVideo.addEventListener('seeked', highlightSection);
  highlightSection();
}
