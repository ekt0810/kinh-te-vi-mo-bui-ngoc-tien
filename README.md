# Kinh tế vi mô cho Bùi Ngọc Tiên

[Mở lớp trên GitHub Pages](https://ekt0810.github.io/kinh-te-vi-mo-bui-ngoc-tien/)

Các video dùng giọng tiếng Việt Hoài My (`vi-VN-HoaiMyNeural`). Lời giảng, phụ đề và mốc chuyển chương được đồng bộ theo cùng bản thu. [Danh mục giọng đọc của Microsoft](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)

[Bắt đầu với Kinh tế vi mô cho người học quản trị](https://ekt0810.github.io/kinh-te-vi-mo-bui-ngoc-tien/quan-tri.html). Một video nhập môn và sáu video theo sáu PDF dẫn từ quyết định thực tế đến đồ thị, đơn vị tính và bài tự kiểm tra. Mỗi chương ghi trang PDF để đọc sâu hơn.

[Đề trắc nghiệm A và B](https://ekt0810.github.io/kinh-te-vi-mo-bui-ngoc-tien/de-trac-nghiem.html) có 18 câu mỗi đề, ba câu mỗi chương, kèm giải thích và kết quả theo chương. Mục nguồn ghi rõ lịch thi VAA đã tra được và giới hạn xác minh đề cũ.

[Xem 5 video giải bài](https://ekt0810.github.io/kinh-te-vi-mo-bui-ngoc-tien/#video). Mỗi video dài khoảng 80 giây, có giọng đọc tiếng Việt, phụ đề CC và nút sang bài tự luyện. Tiên có thể mở từ sổ tay của từng ngày. Trang chủ gợi ý buổi tiếp theo dựa trên những ngày Tiên đã đánh dấu hoàn thành.

[Sổ tay học từng bước](https://ekt0810.github.io/kinh-te-vi-mo-bui-ngoc-tien/huong-dan-hoc.html) hướng dẫn Tiên viết phép tính và lý do bên cạnh, sau đó tự giải bài đổi số. Năm bài thực hành có phản hồi cho ô sai đầu tiên. Hai buổi cuối hướng dẫn tự chấm và sửa lỗi bằng câu mới.

[Theo lộ trình 7 ngày để đạt mục tiêu 6/10](https://ekt0810.github.io/kinh-te-vi-mo-bui-ngoc-tien/#lo-trinh). Năm ngày đầu học bản chất rồi tập tính trên giấy. Ngày 6 làm đề A và chữa theo chương. Ngày 7 sửa lỗi và thử đề B. Tiên có thể đánh dấu những ngày đã tự làm được bài.

Sáu chương ôn tập có bài chẩn đoán, ví dụ, đồ thị, thẻ công thức và một đề luyện trên thang 10. Trắc nghiệm chiếm 2 điểm. Phần tự luận chiếm 8 điểm và có hướng dẫn tự chấm từng bước.

Trang chạy trong trình duyệt. Câu trả lời và điểm tự chấm được lưu trên thiết bị đang học khi trình duyệt cho phép.

Lớp tương tác sử dụng trình phát ngoại tuyến của [OpenMAIC](https://github.com/THU-MAIC/OpenMAIC). Giấy phép của dự án có trong `LICENSE-OpenMAIC`. Tệp `economics-final-review.maic.zip` có thể nhập vào OpenMAIC.

## Chạy kiểm thử giao diện

Bộ kiểm thử dùng Playwright để mở lớp trong trình duyệt và tạo một phiên học riêng cho từng ca. Từ thư mục repo, chạy các lệnh sau với Node.js 22 trở lên.

```sh
npm ci
npx playwright install chromium
npm test
```

Mặc định bộ kiểm thử mở bản GitHub Pages. Để kiểm tra bản đang sửa, đặt biến môi trường `CLASSROOM_URL` thành địa chỉ máy chủ cục bộ có dấu `/` cuối. Có thể đặt `BROWSER_CHANNEL=msedge` để dùng Microsoft Edge đã cài trên máy.
