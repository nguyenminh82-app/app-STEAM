import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let _filename = "";
let _dirname = "";
try {
  _filename = fileURLToPath(import.meta.url);
  _dirname = path.dirname(_filename);
} catch (e) {
  _filename = __filename;
  _dirname = __dirname;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Initialize GoogleGenAI
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API endpoint to generate STEAM plans
  app.post("/api/generate-plan", async (req, res) => {
    try {
      const { topic, name, age, model, duration, extraNotes } = req.body;

      if (!name || !topic || !age || !model || !duration) {
        return res.status(400).json({ error: "Thiếu thông tin bắt buộc" });
      }

      // Construct pedagogical prompt
      const prompt = `
Bạn là một chuyên gia giáo dục mầm non hàng đầu và chuyên gia về phương pháp giáo dục STEAM.
Hãy soạn thảo một giáo án chi tiết và chất lượng cao cho hoạt động sau:
- Tên hoạt động/bài học: ${name}
- Chủ đề chính: ${topic}
- Độ tuổi mục tiêu: ${age}
- Thời lượng: ${duration}
- Mô hình áp dụng: ${model}
${extraNotes ? `- Yêu cầu bổ sung hoặc lưu ý đặc biệt: ${extraNotes}` : ""}

---

Yêu cầu nội dung giáo án phải cực kỳ chi tiết, thực tế, dễ áp dụng, viết bằng Tiếng Việt và trình bày dưới dạng Markdown chuyên nghiệp. Hãy cấu trúc giáo án theo định dạng chuẩn sau đây:

# GIÁO ÁN STEAM: [Tên hoạt động viết HOA]

## I. THÔNG TIN CHUNG
- **Tên bài học:** ${name}
- **Chủ đề:** ${topic}
- **Độ tuổi:** ${age}
- **Thời lượng:** ${duration}
- **Mô hình giáo dục:** Mô hình ${model} (STEAM)

## II. MỤC TIÊU CẦN ĐẠT (Kiến thức - Kỹ năng - Thái độ)
- **Kiến thức (S - Science & M - Mathematics):** Trẻ học được khái niệm khoa học gì? Nhận diện đặc tính gì? Đo lường hay tính toán số lượng/hình học như thế nào? (Nêu rõ yếu tố Khoa học và Toán học).
- **Kỹ năng (T - Technology, E - Engineering & A - Art):** Trẻ được rèn luyện kỹ năng sử dụng công cụ/học liệu gì? Thực hiện quy trình thiết kế/chế tạo gì? Sáng tạo/trang trí/thẩm mỹ như thế nào? Kỹ năng làm việc nhóm, giao tiếp và giải quyết vấn đề.
- **Thái độ:** Thái độ hợp tác, tò mò khám phá, kiên trì thử nghiệm và quý trọng sản phẩm.

## III. THÀNH PHẦN STEAM ĐƯỢC TÍCH HỢP
- **S (Science - Khoa học):** ...
- **T (Technology - Công nghệ):** ...
- **E (Engineering - Kỹ thuật):** ...
- **A (Art - Nghệ thuật):** ...
- **M (Mathematics - Toán học):** ...

## IV. CHUẨN BỊ (Đồ dùng & Nguyên vật liệu)
- **Chuẩn bị của giáo viên:** (Học liệu trực quan, máy chiếu, nhạc, dụng cụ minh họa...)
- **Chuẩn bị của trẻ (cho mỗi nhóm hoặc cá nhân):** (Các nguyên vật liệu tái chế, kéo, băng dính, bút màu, đất nặn, cốc nước, giấy vẽ, v.v. Chi tiết số lượng và thông số nếu có).

## V. TIẾN TRÌNH HOẠT ĐỘNG (Chi tiết từng bước theo mô hình ${model})
${
  model === "5E"
    ? `Hãy viết chi tiết 5 bước sau đây, nêu rõ thời gian dự kiến cho mỗi bước, hoạt động của cô, hoạt động của trẻ và các câu hỏi gợi mở của giáo viên:
1. **Gắn kết (Engage) [~... phút]:** Tạo hứng thú, thu hút sự chú ý của trẻ, kích thích tò mò về bài học mới (bài hát, trò chơi, câu đố hoặc tình huống giả định). Nêu ít nhất 3 câu hỏi gợi mở.
2. **Khám phá (Explore) [~... phút]:** Trẻ trực tiếp trải nghiệm, quan sát, sờ, ngửi hoặc làm thí nghiệm đơn giản để thu thập thông tin. Giáo viên quan sát, hỗ trợ trẻ khi cần.
3. **Giải thích (Explain) [~... phút]:** Trẻ chia sẻ, thảo luận kết quả khám phá. Giáo viên chuẩn hóa kiến thức, giải thích khoa học bằng ngôn ngữ dễ hiểu đối với trẻ mầm non.
4. **Áp dụng/Củng cố (Elaborate/Extend) [~... phút]:** Trẻ ứng dụng kiến thức vừa học để tạo ra sản phẩm sáng tạo mới hoặc chơi trò chơi nâng cao. Trải nghiệm mở rộng.
5. **Đánh giá (Evaluate) [~... phút]:** Giáo viên và trẻ cùng nhìn lại hoạt động, trẻ giới thiệu và chia sẻ cảm xúc về sản phẩm của mình, giáo viên nhận xét, khích lệ thái độ học tập.`
    : `Hãy viết chi tiết quy trình EDP mầm non sau đây, nêu rõ thời gian dự kiến cho mỗi bước, hoạt động của cô, hoạt động của trẻ và các câu hỏi gợi mở của giáo viên:
1. **Xác định vấn đề (Identify the Problem) [~... phút]:** Đưa ra câu chuyện/tình huống thực tế dẫn dắt trẻ cần thiết kế hoặc giải quyết một vấn đề gì (ví dụ: làm thế nào để xây ngôi nhà chắc chắn cho chú heo con, làm sao lọc nước bẩn thành sạch). Nêu ít nhất 3 câu hỏi dẫn dắt.
2. **Tưởng tượng/Ý tưởng (Brainstorm/Imagine) [~... phút]:** Trẻ đưa ra các ý tưởng giải pháp, thảo luận về các giải pháp khả thi, nguyên vật liệu cần thiết. Vẽ bản thiết kế sơ bộ hoặc chia sẻ giải pháp.
3. **Thiết kế/Lên kế hoạch (Design/Plan) [~... phút]:** Trẻ cùng nhóm thống nhất bản vẽ thiết kế cuối cùng, chọn lựa nguyên vật liệu và phân công nhiệm vụ cụ thể cho từng thành viên.
4. **Chế tạo/Thử nghiệm (Create/Test) [~... phút]:** Tiến hành chế tạo sản phẩm theo bản thiết kế. Sau đó thử nghiệm xem sản phẩm hoạt động tốt không (ví dụ: thả thuyền xuống nước xem có nổi không, dùng quạt thổi xem nhà có đổ không).
5. **Cải tiến & Chia sẻ (Improve & Share) [~... phút]:** Trẻ thảo luận xem sản phẩm cần chỉnh sửa hay cải tiến chỗ nào để hoàn thiện hơn (ví dụ: gia cố thêm băng keo, trang trí thêm màu sắc) và thuyết trình ngắn gọn về sản phẩm của nhóm mình.`
}

## VI. LƯU Ý SƯ PHẠM VÀ PHÒNG NGỪA RỦI RO
- Những lưu ý quan trọng về an toàn khi trẻ sử dụng nguyên vật liệu (kéo, nước, tăm nhọn...).
- Các tình huống phát sinh có thể xảy ra và cách xử lý khéo léo của giáo viên.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const planText = response.text;
      if (!planText) {
        throw new Error("Không nhận được phản hồi từ mô hình AI.");
      }

      res.json({ content: planText });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Lỗi xử lý yêu cầu soạn giáo án" });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[STEAM Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
