import { STEAMModel } from "./types";

export const DEFAULT_5E_TEMPLATE = `# GIÁO ÁN STEAM: [TÊN HOẠT ĐỘNG VIẾT HOA]

## I. THÔNG TIN CHUNG
- **Tên bài học:** [Tên bài hoạt động...]
- **Chủ đề:** [Chủ đề...]
- **Độ tuổi:** [Độ tuổi...]
- **Thời lượng:** [Thời lượng...]
- **Mô hình giáo dục:** Mô hình 5E (STEAM)

## II. MỤC TIÊU CẦN ĐẠT (Kiến thức - Kỹ năng - Thái độ)
- **Kiến thức (S & M):** Trẻ nhận biết, khám phá được những kiến thức khoa học và toán học nào?
- **Kỹ năng (T, E & A):** Trẻ rèn luyện được kỹ năng công nghệ, kỹ thuật và nghệ thuật thẩm mỹ nào? (Làm việc nhóm, lắp ráp, thiết kế...)
- **Thái độ:** Trẻ hứng thú, tò mò và hợp tác như thế nào?

## III. THÀNH PHẦN STEAM ĐƯỢC TÍCH HỢP
- **S (Science - Khoa học):** [Khái niệm khoa học...]
- **T (Technology - Công nghệ):** [Dụng cụ, công cụ sử dụng...]
- **E (Engineering - Kỹ thuật):** [Quy trình lắp ráp, chế tạo...]
- **A (Art - Nghệ thuật):** [Vẽ trang trí, yếu tố thẩm mỹ...]
- **M (Mathematics - Toán học):** [Đo lường, đếm số lượng, so sánh kích thước...]

## IV. CHUẨN BỊ (Đồ dùng & Nguyên vật liệu)
- **Đồ dùng của cô:** [Tranh ảnh, video, loa máy...]
- **Nguyên vật liệu của trẻ:** [Giấy màu, chai lọ nhựa, kéo, băng dính...]

## V. TIẾN TRÌNH HOẠT ĐỘNG (Chi tiết từng bước)

### 1. Gắn kết (Engage) [~5-7 phút]
- **Hoạt động của cô:** [Tình huống thu hút trẻ, câu đố, trò chơi khởi động...]
- **Hoạt động của trẻ:** [Trẻ lắng nghe, trả lời, tương tác...]
- **Câu hỏi gợi mở:** [Đặt câu hỏi dẫn dắt kích thích tò mò...]

### 2. Khám phá (Explore) [~10 phút]
- **Hoạt động của cô:** [Phân chia nhóm, giao nhiệm vụ tìm tòi, cung cấp nguyên vật liệu...]
- **Hoạt động của trẻ:** [Trẻ thảo luận, quan sát, sờ nặn, làm thí nghiệm hoặc khám phá...]
- **Câu hỏi gợi mở:** [Hỏi thăm tiến trình của trẻ...]

### 3. Giải thích (Explain) [~5-7 phút]
- **Hoạt động của cô:** [Mời đại diện nhóm trình bày, chốt kiến thức khoa học đơn giản...]
- **Hoạt động của trẻ:** [Trẻ phát biểu, lý giải hiện tượng, giải thích phát hiện của mình...]
- **Câu hỏi gợi mở:** [Vì sao con nghĩ vậy? Hiện tượng gì xảy ra?...]

### 4. Áp dụng/Củng cố (Elaborate/Extend) [~8-10 phút]
- **Hoạt động của cô:** [Giao nhiệm vụ sáng tạo sản phẩm mới, cải tiến sản phẩm hoặc mở rộng kiến thức...]
- **Hoạt động của trẻ:** [Thực hiện thiết kế chế tạo hoặc chơi trò chơi củng cố nâng cao...]
- **Câu hỏi gợi mở:** [Làm thế nào để chắc chắn hơn? Trang trí thêm gì?...]

### 5. Đánh giá (Evaluate) [~5 phút]
- **Hoạt động của cô:** [Tổ chức cho trẻ trưng bày sản phẩm, nhận xét, động viên khen ngợi...]
- **Hoạt động của trẻ:** [Trẻ tự giới thiệu sản phẩm, chia sẻ cảm xúc, đánh giá chéo sản phẩm...]
- **Câu hỏi gợi mở:** [Con thích sản phẩm nào nhất? Con học được điều gì?...]

## VI. LƯU Ý SƯ PHẠM VÀ PHÒNG NGỪA RỦI RO
- [An toàn khi dùng kéo, chất lỏng, nguyên liệu nhỏ...]
- [Phương án hỗ trợ trẻ chậm hơn...]
`;

export const DEFAULT_EDP_TEMPLATE = `# GIÁO ÁN STEAM: [TÊN HOẠT ĐỘNG VIẾT HOA]

## I. THÔNG TIN CHUNG
- **Tên bài học:** [Tên bài hoạt động...]
- **Chủ đề:** [Chủ đề...]
- **Độ tuổi:** [Độ tuổi...]
- **Thời lượng:** [Thời lượng...]
- **Mô hình giáo dục:** Mô hình EDP (STEAM)

## II. MỤC TIÊU CẦN ĐẠT (Kiến thức - Kỹ năng - Thái độ)
- **Kiến thức (S & M):** Kiến thức khoa học nền tảng và toán học liên quan đến vấn đề kỹ thuật là gì?
- **Kỹ năng (T, E & A):** Quy trình kỹ thuật (chế tạo), sử dụng công cụ và trang trí thẩm mỹ.
- **Thái độ:** Sự tự tin, hợp tác và kiên trì tìm giải pháp khi thử nghiệm thất bại.

## III. THÀNH PHẦN STEAM ĐƯỢC TÍCH HỢP
- **S (Science - Khoa học):** [Khái niệm lực, cân bằng, vật lý cơ bản...]
- **T (Technology - Công nghệ):** [Dụng cụ đo đạc, dụng cụ chế tạo...]
- **E (Engineering - Kỹ thuật):** [Quy trình thiết kế kỹ thuật EDP...]
- **A (Art - Nghệ thuật):** [Hình dáng, màu sắc, trang trí sản phẩm...]
- **M (Mathematics - Toán học):** [Hình học, đo lường kích thước, chịu lực...]

## IV. CHUẨN BỊ (Đồ dùng & Nguyên vật liệu)
- **Đồ dùng của cô:** [Bối cảnh tình huống, hộp bí mật, video minh họa...]
- **Nguyên vật liệu của trẻ:** [Các vật liệu rời: que đè lưỡi, cốc giấy, dây chun, bìa carton...]

## V. TIẾN TRÌNH HOẠT ĐỘNG (Quy trình kỹ thuật EDP)

### 1. Xác định vấn đề (Identify the Problem) [~5-7 phút]
- **Hoạt động của cô:** [Kể câu chuyện, chiếu video, đưa bối cảnh thử thách kỹ thuật cần giải quyết...]
- **Hoạt động của trẻ:** [Nhận nhiệm vụ thiết kế, cùng tìm hiểu tiêu chí sản phẩm cần đạt...]
- **Câu hỏi dẫn dắt:** [Chúng ta cần giải quyết vấn đề gì? Tiêu chí là gì?...]

### 2. Tưởng tượng/Ý tưởng (Brainstorm/Imagine) [~5-7 phút]
- **Hoạt động của cô:** [Gợi ý các phương án, cho trẻ xem các nguyên liệu có sẵn...]
- **Hoạt động của trẻ:** [Thảo luận đưa ra ý tưởng, chọn giải pháp, vẽ nhanh bản phác thảo...]
- **Câu hỏi dẫn dắt:** [Con có ý tưởng gì? Nguyên vật liệu nào giúp ích cho con?...]

### 3. Thiết kế/Lên kế hoạch (Design/Plan) [~5 phút]
- **Hoạt động của cô:** [Hỗ trợ các nhóm thống nhất ý tưởng phác thảo cuối cùng và phân công công việc...]
- **Hoạt động của trẻ:** [Phác họa bản thiết kế chi tiết lên giấy, chọn nguyên liệu về bàn...]
- **Câu hỏi dẫn dắt:** [Ai sẽ làm nhiệm vụ gì? Bản thiết kế cần bổ sung gì?...]

### 4. Chế tạo/Thử nghiệm (Create/Test) [~12-15 phút]
- **Hoạt động của cô:** [Giám sát an toàn, hỗ trợ kỹ thuật khó khi trẻ yêu cầu...]
- **Hoạt động của trẻ:** [Chế tạo sản phẩm theo nhóm. Tiến hành đưa vào thử nghiệm thực tế (thả trôi, chịu tải, thổi gió...)...]
- **Câu hỏi dẫn dắt:** [Sản phẩm có đạt tiêu chí đề ra không? Tại sao bị hỏng/đổ?...]

### 5. Cải tiến & Chia sẻ (Improve & Share) [~5-7 phút]
- **Hoạt động của cô:** [Khuyến khích trẻ sửa đổi nếu thử nghiệm thất bại, hướng dẫn thuyết trình...]
- **Hoạt động của trẻ:** [Sửa đổi, gia cố sản phẩm. Đại diện thuyết trình chia sẻ ý tưởng và bài học kinh nghiệm...]
- **Câu hỏi dẫn dắt:** [Nếu được làm lại, con sẽ cải tiến chỗ nào? Con tâm đắc nhất điều gì?...]

## VI. LƯU Ý SƯ PHẠM VÀ PHÒNG NGỪA RỦI RO
- [Đảm bảo an toàn kỹ thuật, bảo quản nguyên liệu nhựa/nhọn...]
- [Phương án động viên khi trẻ nản lòng khi thử nghiệm chưa thành công...]
`;

export function getTemplate(model: STEAMModel, name: string, topic: string, age: string, duration: string): string {
  const template = model === "5E" ? DEFAULT_5E_TEMPLATE : DEFAULT_EDP_TEMPLATE;
  return template
    .replace("[TÊN HOẠT ĐỘNG VIẾT HOA]", name.toUpperCase())
    .replace("[Tên bài hoạt động...]", name)
    .replace("[Chủ đề...]", topic)
    .replace("[Độ tuổi...]", age)
    .replace("[Thời lượng...]", duration);
}
