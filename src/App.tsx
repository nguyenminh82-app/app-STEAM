import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  FolderOpen,
  Edit3,
  ArrowLeft,
  Plus,
  Trash2,
  Copy,
  Printer,
  Download,
  Check,
  Clock,
  User,
  FileText,
  Search,
  BookOpen,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  Save,
  PenTool,
  RotateCcw
} from "lucide-react";
import { STEAMPlan, AppView, STEAMModel } from "./types";
import { MarkdownRenderer } from "./components/MarkdownRenderer";
import { getTemplate } from "./templates";

const LOADING_STEPS = [
  "Đang khởi động trợ lý ảo mầm non...",
  "Nghiên cứu đặc điểm tâm lý độ tuổi và chủ đề...",
  "Xây dựng mục tiêu phát triển kiến thức và kỹ năng...",
  "Tích hợp các thành phần S-T-E-A-M đồng bộ...",
  "Soạn thảo nội dung hoạt động chi tiết từng bước...",
  "Thiết lập câu hỏi gợi mở khơi gợi tư duy mầm non...",
  "Hoàn thiện giáo án và tối ưu hóa định dạng..."
];

export default function App() {
  const [view, setView] = useState<AppView>("dashboard");
  const [plans, setPlans] = useState<STEAMPlan[]>([]);
  const [currentPlan, setCurrentPlan] = useState<STEAMPlan | null>(null);

  // Form states
  const [topic, setTopic] = useState("");
  const [lessonName, setLessonName] = useState("");
  const [age, setAge] = useState("4-5 tuổi");
  const [duration, setDuration] = useState("30 phút");
  const [model, setModel] = useState<STEAMModel>("5E");
  const [useAI, setUseAI] = useState(true);
  const [extraNotes, setExtraNotes] = useState("");

  // Search & Filter states in Library
  const [searchTerm, setSearchTerm] = useState("");
  const [filterModel, setFilterModel] = useState<string>("all");
  const [filterAge, setFilterAge] = useState<string>("all");

  // UI status states
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load plans from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("steam_plans");
      if (saved) {
        setPlans(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Lỗi đọc dữ liệu từ localStorage", e);
    }
  }, []);

  // Save plans to local storage
  const savePlansToStorage = (updatedPlans: STEAMPlan[]) => {
    setPlans(updatedPlans);
    localStorage.setItem("steam_plans", JSON.stringify(updatedPlans));
  };

  // Cycling loading texts
  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 3000);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Copy to clipboard helper
  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Export as markdown file helper
  const handleDownloadFile = (plan: STEAMPlan) => {
    const element = document.createElement("a");
    const file = new Blob([plan.content], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `Giao_an_STEAM_${plan.model}_${plan.name.replace(/\s+/g, "_")}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Reset Create Form
  const resetForm = () => {
    setTopic("");
    setLessonName("");
    setAge("4-5 tuổi");
    setDuration("30 phút");
    setModel("5E");
    setUseAI(true);
    setExtraNotes("");
    setErrorMsg(null);
  };

  // Handle plan creation
  const handleGeneratePlan = async () => {
    if (!lessonName.trim() || !topic.trim()) {
      setErrorMsg("Vui lòng nhập đầy đủ Tên hoạt động và Chủ đề!");
      return;
    }

    setErrorMsg(null);

    if (useAI) {
      setLoading(true);
      try {
        const response = await fetch("/api/generate-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic,
            name: lessonName,
            age,
            model,
            duration,
            extraNotes
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Không thể kết nối đến máy chủ AI.");
        }

        const newPlan: STEAMPlan = {
          id: Date.now().toString(),
          name: lessonName,
          topic,
          age,
          duration,
          model,
          content: data.content,
          createdAt: new Date().toLocaleDateString("vi-VN"),
          extraNotes
        };

        setCurrentPlan(newPlan);
        setView("view-plan");
      } catch (err: any) {
        console.error(err);
        setErrorMsg(err.message || "Đã xảy ra lỗi không xác định khi kết nối với AI.");
      } finally {
        setLoading(false);
      }
    } else {
      // Manual creation - Initialize with rich pedagogical template
      const templateText = getTemplate(model, lessonName, topic, age, duration);
      const newPlan: STEAMPlan = {
        id: Date.now().toString(),
        name: lessonName,
        topic,
        age,
        duration,
        model,
        content: templateText,
        createdAt: new Date().toLocaleDateString("vi-VN"),
        extraNotes
      };
      setCurrentPlan(newPlan);
      setView("edit-plan"); // Direct to editor so they can customize it
    }
  };

  // Save/Update plan in storage
  const handleSavePlan = () => {
    if (!currentPlan) return;

    const exists = plans.some((p) => p.id === currentPlan.id);
    let updated: STEAMPlan[];

    if (exists) {
      updated = plans.map((p) => (p.id === currentPlan.id ? currentPlan : p));
    } else {
      updated = [currentPlan, ...plans];
    }

    savePlansToStorage(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  // Delete plan
  const handleDeletePlan = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (window.confirm("Bạn có chắc chắn muốn xóa giáo án này không?")) {
      const updated = plans.filter((p) => p.id !== id);
      savePlansToStorage(updated);
      if (currentPlan?.id === id) {
        setCurrentPlan(null);
      }
      // If we are looking at the library, stay there. If we are viewing the deleted plan, go back to library/dashboard
      if (view === "view-plan") {
        setView("library");
      }
    }
  };

  // Start editing saved plan
  const handleStartEdit = (plan: STEAMPlan, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCurrentPlan(plan);
    setView("edit-plan");
  };

  // View saved plan
  const handleViewPlan = (plan: STEAMPlan) => {
    setCurrentPlan(plan);
    setView("view-plan");
  };

  // Filter plans based on searches and selections
  const filteredPlans = plans.filter((plan) => {
    const matchesSearch =
      plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.topic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesModel = filterModel === "all" ? true : plan.model === filterModel;
    const matchesAge = filterAge === "all" ? true : plan.age === filterAge;
    return matchesSearch && matchesModel && matchesAge;
  });

  return (
    <div className="min-h-screen bg-[#f3faf7] text-gray-800 flex flex-col selection:bg-emerald-200 selection:text-emerald-900">
      {/* HEADER */}
      <header className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-md no-print py-4 px-6 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView("dashboard")}>
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs">
              <Sparkles className="w-7 h-7 text-white fill-amber-300" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                STEAM <span className="text-amber-300 font-extrabold text-sm sm:text-base px-2 py-0.5 bg-white/10 rounded-md border border-white/20">5E–EDP</span>
              </h1>
              <p className="text-[11px] sm:text-[12px] opacity-90 font-medium">Trợ Lý Thiết Kế Giáo Án Mầm Non Thông Minh</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                resetForm();
                setView("create");
              }}
              className="px-4 py-2 bg-amber-400 text-emerald-950 font-bold rounded-xl shadow-md hover:bg-amber-300 active:scale-95 transition-all text-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[3]" /> Tạo bài học mới
            </button>
            <button
              onClick={() => setView("library")}
              className="px-4 py-2 bg-emerald-600/50 hover:bg-emerald-600/80 border border-emerald-400/30 text-white font-semibold rounded-xl transition-all text-sm flex items-center gap-1.5"
            >
              <FolderOpen className="w-4 h-4" /> Thư viện của tôi
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8">
        <AnimatePresence mode="wait">
          {/* 1. DASHBOARD VIEW */}
          {view === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              {/* HERO BANNER */}
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden border border-emerald-500/20">
                <div className="absolute right-0 top-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                <div className="absolute left-1/3 bottom-0 w-60 h-60 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />
                
                <div className="max-w-2xl space-y-4 relative z-10">
                  <span className="px-3.5 py-1.5 bg-emerald-500/30 border border-emerald-400/40 text-emerald-100 rounded-full text-xs font-bold tracking-wider uppercase inline-block">
                    Công cụ cho giáo viên mầm non thế hệ mới
                  </span>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-black leading-tight tracking-tight">
                    Kiến tạo Giáo án STEAM cực kỳ nhanh chóng
                  </h2>
                  <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-lg">
                    Sử dụng trí tuệ nhân tạo để thiết kế bài giảng tích hợp Khoa học (S), Công nghệ (T), Kỹ thuật (E), Nghệ thuật (A) và Toán học (M) chuyên nghiệp chuẩn 5E & EDP.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      onClick={() => {
                        resetForm();
                        setView("create");
                      }}
                      className="px-6 py-3 bg-white text-emerald-800 font-extrabold rounded-xl shadow-lg hover:bg-emerald-50 active:scale-95 transition-all text-sm flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-600 fill-emerald-100" /> Bắt đầu tạo bài học
                    </button>
                    <button
                      onClick={() => setView("library")}
                      className="px-6 py-3 bg-emerald-500/40 hover:bg-emerald-500/60 border border-emerald-400/30 font-bold rounded-xl transition-all text-sm"
                    >
                      Khám phá thư viện đã lưu
                    </button>
                  </div>
                </div>
              </div>

              {/* THREE MAIN QUICK LINKS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button
                  onClick={() => {
                    resetForm();
                    setView("create");
                  }}
                  className="group p-6 bg-white rounded-3xl shadow-sm border border-emerald-100 hover:border-emerald-400 hover:shadow-md transition-all text-left flex gap-4 cursor-pointer"
                >
                  <div className="p-4 bg-emerald-50 rounded-2xl group-hover:bg-emerald-100 transition-all text-emerald-600">
                    <Plus className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-emerald-950">✨ Tạo hoạt động mới</h3>
                    <p className="text-xs text-gray-500 mt-1">Soạn giáo án mới bằng Trí tuệ nhân tạo (AI) hoặc sử dụng khung mẫu chuyên sâu.</p>
                  </div>
                </button>

                <button
                  onClick={() => setView("library")}
                  className="group p-6 bg-white rounded-3xl shadow-sm border border-blue-100 hover:border-blue-400 hover:shadow-md transition-all text-left flex gap-4 cursor-pointer"
                >
                  <div className="p-4 bg-blue-50 rounded-2xl group-hover:bg-blue-100 transition-all text-blue-600">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-blue-950">📂 Giáo án đã lưu</h3>
                    <p className="text-xs text-gray-500 mt-1">Nơi lưu trữ tất cả giáo án của bạn. Tìm kiếm, tải về hoặc in trực tiếp cực tiện lợi.</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setView("library"); // Open library with focus on modifying
                  }}
                  className="group p-6 bg-white rounded-3xl shadow-sm border border-amber-100 hover:border-amber-400 hover:shadow-md transition-all text-left flex gap-4 cursor-pointer"
                >
                  <div className="p-4 bg-amber-50 rounded-2xl group-hover:bg-amber-100 transition-all text-amber-600">
                    <Edit3 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-amber-950">✏️ Sửa giáo án</h3>
                    <p className="text-xs text-gray-500 mt-1">Chỉnh sửa nhanh, bổ sung ý tưởng hoặc tối ưu giáo án đã lập bằng công cụ biên soạn trực quan.</p>
                  </div>
                </button>
              </div>

              {/* RECENT PLANS & FRAMEWORKS SECTION */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* RECENT PLANS (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold text-gray-950 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-emerald-600" /> Giáo án gần đây
                    </h3>
                    {plans.length > 0 && (
                      <button
                        onClick={() => setView("library")}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
                      >
                        Xem tất cả ({plans.length})
                      </button>
                    )}
                  </div>

                  {plans.length === 0 ? (
                    <div className="p-8 bg-white/70 border border-dashed border-emerald-200 rounded-3xl text-center space-y-3">
                      <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                        <Plus className="w-5 h-5 text-emerald-600" />
                      </div>
                      <p className="text-sm font-medium text-gray-500">Bạn chưa có giáo án nào được lưu.</p>
                      <button
                        onClick={() => {
                          resetForm();
                          setView("create");
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition"
                      >
                        Tạo giáo án đầu tiên ngay
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {plans.slice(0, 3).map((plan) => (
                        <div
                          key={plan.id}
                          onClick={() => handleViewPlan(plan)}
                          className="p-4 bg-white rounded-2xl border border-gray-100 shadow-xs hover:border-emerald-300 hover:shadow-xs cursor-pointer transition-all flex items-center justify-between gap-4"
                        >
                          <div className="space-y-1 min-w-0">
                            <h4 className="font-bold text-gray-900 truncate">{plan.name}</h4>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md font-bold">
                                {plan.model}
                              </span>
                              <span>Chủ đề: {plan.topic}</span>
                              <span className="hidden sm:inline">•</span>
                              <span>{plan.age}</span>
                              <span className="hidden sm:inline">•</span>
                              <span>{plan.duration}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1.5 no-print shrink-0">
                            <button
                              onClick={(e) => handleStartEdit(plan, e)}
                              className="p-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg transition"
                              title="Sửa giáo án"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => handleDeletePlan(plan.id, e)}
                              className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition"
                              title="Xóa giáo án"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* PEDAGOGICAL TIPS (5 cols) */}
                <div className="lg:col-span-5 space-y-4">
                  <h3 className="text-xl font-extrabold text-gray-950 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-teal-600" /> Góc kiến thức STEAM
                  </h3>

                  <div className="space-y-3">
                    <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 rounded-lg bg-emerald-500 text-white font-bold text-xs flex items-center justify-center">5E</span>
                        <h4 className="font-bold text-emerald-950 text-sm">Mô hình dạy học 5E</h4>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        Thích hợp với việc <strong>khám phá chủ đề khoa học</strong>. Gồm 5 giai đoạn: Gắn kết (Engage) &rarr; Khám phá (Explore) &rarr; Giải thích (Explain) &rarr; Áp dụng (Elaborate) &rarr; Đánh giá (Evaluate).
                      </p>
                    </div>

                    <div className="p-5 bg-teal-50/50 rounded-2xl border border-teal-100/50">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 rounded-lg bg-teal-500 text-white font-bold text-xs flex items-center justify-center">EDP</span>
                        <h4 className="font-bold text-teal-950 text-sm">Quy trình thiết kế kỹ thuật (EDP)</h4>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        Thích hợp với các <strong>hoạt động chế tạo, lập kế hoạch xây dựng giải pháp</strong>. Các bước: Xác định vấn đề &rarr; Tưởng tượng ý tưởng &rarr; Lên thiết kế &rarr; Chế tạo & Thử nghiệm &rarr; Cải tiến & Chia sẻ.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. CREATE VIEW */}
          {view === "create" && (
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="max-w-3xl mx-auto bg-white p-6 sm:p-10 rounded-3xl shadow-lg border border-emerald-100"
            >
              <div className="flex items-center gap-3 mb-6">
                <button
                  onClick={() => setView("dashboard")}
                  className="p-2 hover:bg-gray-100 rounded-xl transition"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h2 className="text-2xl font-black text-emerald-950">Thiết kế Hoạt động mới</h2>
                  <p className="text-xs text-gray-500">Điền thông tin và để Trợ lý AI hoặc bản mẫu cấu trúc giúp bạn soạn giáo án</p>
                </div>
              </div>

              {errorMsg && (
                <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2 text-rose-800 text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p>{errorMsg}</p>
                </div>
              )}

              <div className="space-y-5">
                {/* Topic field */}
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-gray-700 block">Chủ đề chính <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Ví dụ: Nước và hiện tượng tự nhiên, Phương tiện giao thông, Gia đình, Thực vật..."
                    className="w-full p-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm font-medium"
                  />
                </div>

                {/* Lesson name field */}
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-gray-700 block">Tên bài hoạt động <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={lessonName}
                    onChange={(e) => setLessonName(e.target.value)}
                    placeholder="Ví dụ: Chế tạo Thuyền nổi trên mặt nước, Vòng đời của nước, Thiết kế xe bong bóng..."
                    className="w-full p-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm font-medium"
                  />
                </div>

                {/* Age & Duration Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Age Group */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700 block">Độ tuổi mầm non</label>
                    <div className="relative">
                      <select
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-full p-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm font-semibold bg-white cursor-pointer appearance-none"
                      >
                        <option>3-4 tuổi (Bé)</option>
                        <option>4-5 tuổi (Nhỡ)</option>
                        <option>5-6 tuổi (Lớn)</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                        <User className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-gray-700 block">Thời lượng hoạt động</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        list="durations"
                        placeholder="Chọn hoặc nhập (ví dụ: 30 phút)"
                        className="w-full p-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm font-semibold"
                      />
                      <datalist id="durations">
                        <option value="20 phút" />
                        <option value="25 phút" />
                        <option value="30 phút" />
                        <option value="35 phút" />
                        <option value="40 phút" />
                      </datalist>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                        <Clock className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Model selection (5E vs EDP) */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 block">Mô hình giáo dục STEAM</label>
                  <div className="grid grid-cols-2 gap-4">
                    {/* 5E Card */}
                    <div
                      onClick={() => setModel("5E")}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        model === "5E"
                          ? "border-emerald-500 bg-emerald-50/50"
                          : "border-gray-100 hover:border-gray-200 bg-gray-50/30"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-5 h-5 rounded-md bg-emerald-500 text-white font-bold text-2xs flex items-center justify-center">5E</span>
                        <span className="font-extrabold text-sm text-gray-900">Mô hình 5E</span>
                      </div>
                      <p className="text-2xs text-gray-500">Gắn kết - Khám phá - Giải thích - Áp dụng - Đánh giá. Phù hợp nhất cho khám phá khoa học.</p>
                    </div>

                    {/* EDP Card */}
                    <div
                      onClick={() => setModel("EDP")}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        model === "EDP"
                          ? "border-teal-500 bg-teal-50/50"
                          : "border-gray-100 hover:border-gray-200 bg-gray-50/30"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-5 h-5 rounded-md bg-teal-500 text-white font-bold text-2xs flex items-center justify-center">EDP</span>
                        <span className="font-extrabold text-sm text-gray-900">Mô hình EDP</span>
                      </div>
                      <p className="text-2xs text-gray-500">Vấn đề - Ý tưởng - Thiết kế - Thử nghiệm - Cải tiến. Thích hợp nhất cho bài học chế tạo.</p>
                    </div>
                  </div>
                </div>

                {/* AI suggestion checkbox */}
                <div
                  onClick={() => setUseAI(!useAI)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-4 ${
                    useAI
                      ? "border-emerald-200 bg-emerald-50/30 text-emerald-950"
                      : "border-gray-200 bg-gray-50/30 text-gray-500"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${useAI ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-400"}`}>
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Sử dụng Trí tuệ Nhân tạo (AI) gợi ý giáo án</h4>
                      <p className="text-xs text-gray-500">AI sẽ tự động soạn thảo chi tiết mục tiêu, chuẩn bị và các bước cụ thể</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={useAI}
                    onChange={() => {}} // handled by div click
                    className="w-5 h-5 accent-emerald-600 shrink-0"
                  />
                </div>

                {/* Extra Notes / Instructions */}
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-gray-700 block">Yêu cầu bổ sung hoặc ý tưởng của bạn (Tùy chọn)</label>
                  <textarea
                    value={extraNotes}
                    onChange={(e) => setExtraNotes(e.target.value)}
                    rows={3}
                    placeholder="Ví dụ: Ưu tiên sử dụng nguyên liệu bìa các-tông tái chế; Trẻ cần làm theo nhóm 4 bé; Hãy bổ sung lời thoại cụ thể cho cô..."
                    className="w-full p-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition text-sm font-medium resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="pt-4 grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setView("dashboard")}
                    className="py-3.5 bg-gray-100 hover:bg-gray-200 active:scale-98 text-gray-700 font-bold rounded-xl text-sm transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    onClick={handleGeneratePlan}
                    className="py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-bold rounded-xl text-sm shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> {useAI ? "Tạo giáo án với AI" : "Thiết lập thủ công"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. LOADING UI VIEW */}
          {loading && (
            <div className="fixed inset-0 bg-emerald-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full text-center space-y-6 border border-emerald-100"
              >
                <div className="relative w-20 h-20 mx-auto">
                  <div className="absolute inset-0 border-4 border-emerald-100 rounded-full" />
                  <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-7 h-7 text-emerald-500 fill-emerald-50 animate-pulse" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold text-emerald-950">AI đang soạn giáo án...</h3>
                  <div className="h-10 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={loadingStep}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-sm text-gray-500 font-medium max-w-xs mx-auto"
                      >
                        {LOADING_STEPS[loadingStep]}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </div>

                <p className="text-2xs text-gray-400">Quá trình này có thể mất khoảng 15-30 giây. Vui lòng giữ cửa sổ mở.</p>
              </motion.div>
            </div>
          )}

          {/* 4. VIEW PLAN VIEW */}
          {view === "view-plan" && currentPlan && (
            <motion.div
              key="view-plan"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              {/* Toolbar Actions */}
              <div className="bg-white p-4 rounded-3xl shadow-xs border border-emerald-100 flex flex-wrap items-center justify-between gap-4 no-print">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setView("library")}
                    className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-600 transition flex items-center gap-1 text-sm font-bold"
                  >
                    <ArrowLeft className="w-4 h-4" /> Quay lại thư viện
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={handleSavePlan}
                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold rounded-xl text-xs sm:text-sm shadow-xs transition flex items-center gap-1.5"
                  >
                    {saveSuccess ? <Check className="w-4 h-4 stroke-[3]" /> : <Save className="w-4 h-4" />}
                    {saveSuccess ? "Đã lưu!" : "Lưu vào Thư viện"}
                  </button>

                  <button
                    onClick={() => handleCopyToClipboard(currentPlan.content)}
                    className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-700 font-semibold rounded-xl text-xs sm:text-sm transition flex items-center gap-1.5"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Đã sao chép!" : "Sao chép bài viết"}
                  </button>

                  <button
                    onClick={() => handleDownloadFile(currentPlan)}
                    className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 transition"
                    title="Tải về file Markdown"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 transition"
                    title="In giáo án"
                  >
                    <Printer className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setView("edit-plan")}
                    className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-emerald-950 font-bold rounded-xl text-xs sm:text-sm transition flex items-center gap-1.5"
                  >
                    <Edit3 className="w-4 h-4" /> Sửa bài học
                  </button>
                </div>
              </div>

              {/* Printable sheet container */}
              <div className="bg-white p-6 sm:p-12 rounded-3xl shadow-xl border border-emerald-100 relative print:shadow-none print:border-none print:p-0">
                {/* Print header (only visible during printing) */}
                <div className="hidden print:block text-center border-b pb-4 mb-6">
                  <h1 className="text-xl font-bold uppercase tracking-wide">Giáo Án Giảng Dạy STEAM Mầm Non</h1>
                  <p className="text-xs text-gray-500 mt-1">Hệ thống giáo án mầm non chuyên nghiệp chuẩn tích hợp 5E & EDP</p>
                </div>

                {/* Ribbon Tag */}
                <div className="absolute top-6 right-6 no-print">
                  <span className={`px-4 py-2 text-xs font-black rounded-xl border tracking-wide inline-block ${
                    currentPlan.model === "5E"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-teal-50 text-teal-700 border-teal-200"
                  }`}>
                    MÔ HÌNH {currentPlan.model}
                  </span>
                </div>

                {/* Plan Metadata Display */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-emerald-50/40 p-4 sm:p-6 rounded-2xl border border-emerald-100/50 mb-8 mt-2 print:bg-gray-50">
                  <div>
                    <span className="text-2xs text-gray-400 font-semibold block uppercase tracking-wider">Tên Hoạt Động</span>
                    <span className="font-extrabold text-sm text-emerald-950">{currentPlan.name}</span>
                  </div>
                  <div>
                    <span className="text-2xs text-gray-400 font-semibold block uppercase tracking-wider">Chủ Đề</span>
                    <span className="font-extrabold text-sm text-emerald-950">{currentPlan.topic}</span>
                  </div>
                  <div>
                    <span className="text-2xs text-gray-400 font-semibold block uppercase tracking-wider">Độ Tuổi</span>
                    <span className="font-extrabold text-sm text-emerald-950">{currentPlan.age}</span>
                  </div>
                  <div>
                    <span className="text-2xs text-gray-400 font-semibold block uppercase tracking-wider">Thời Lượng</span>
                    <span className="font-extrabold text-sm text-emerald-950">{currentPlan.duration}</span>
                  </div>
                </div>

                {/* Plan content parsed from markdown */}
                <div className="prose max-w-none text-gray-800">
                  <MarkdownRenderer content={currentPlan.content} />
                </div>
              </div>
            </motion.div>
          )}

          {/* 5. EDIT/MANUAL PLAN VIEW */}
          {view === "edit-plan" && currentPlan && (
            <motion.div
              key="edit-plan"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Back Bar */}
              <div className="bg-white p-4 rounded-3xl shadow-xs border border-emerald-100 flex items-center justify-between gap-4 no-print">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (window.confirm("Hủy thay đổi và quay lại? Các chỉnh sửa chưa lưu sẽ bị mất.")) {
                        setView("view-plan");
                      }
                    }}
                    className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-600 transition flex items-center gap-1 text-sm font-bold"
                  >
                    <ArrowLeft className="w-4 h-4" /> Quay lại xem giáo án
                  </button>
                </div>
                <div>
                  <h3 className="font-extrabold text-emerald-950 text-base">✏️ Chế độ Biên soạn Giáo án</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      // Reset to original template
                      if (window.confirm("Bạn có muốn đặt lại nội dung giáo án về mẫu tiêu chuẩn ban đầu không?")) {
                        const defaultText = getTemplate(
                          currentPlan.model,
                          currentPlan.name,
                          currentPlan.topic,
                          currentPlan.age,
                          currentPlan.duration
                        );
                        setCurrentPlan({ ...currentPlan, content: defaultText });
                      }
                    }}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs transition flex items-center gap-1"
                    title="Đặt lại về mẫu chuẩn"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Mẫu chuẩn
                  </button>
                  <button
                    onClick={() => {
                      handleSavePlan();
                      setView("view-plan");
                    }}
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black rounded-xl text-xs sm:text-sm shadow-xs transition flex items-center gap-1"
                  >
                    <Check className="w-4 h-4 stroke-[3]" /> Lưu thay đổi
                  </button>
                </div>
              </div>

              {/* Split Panel: Editor Left, Live Preview Right */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Editor Panel (5 cols or 6 cols depending on space) */}
                <div className="lg:col-span-6 bg-white p-6 rounded-3xl shadow-md border border-emerald-100 flex flex-col space-y-4">
                  <h3 className="font-extrabold text-gray-900 border-b pb-2 flex items-center gap-2 text-sm uppercase tracking-wide">
                    <PenTool className="w-4 h-4 text-emerald-600" /> Nhập nội dung Giáo án (Markdown)
                  </h3>

                  {/* Metadata fields in editor */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="font-bold text-gray-500">Tên bài hoạt động</span>
                      <input
                        type="text"
                        value={currentPlan.name}
                        onChange={(e) => setCurrentPlan({ ...currentPlan, name: e.target.value })}
                        className="w-full p-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="font-bold text-gray-500">Chủ đề chính</span>
                      <input
                        type="text"
                        value={currentPlan.topic}
                        onChange={(e) => setCurrentPlan({ ...currentPlan, topic: e.target.value })}
                        className="w-full p-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="font-bold text-gray-500">Độ tuổi</span>
                      <select
                        value={currentPlan.age}
                        onChange={(e) => setCurrentPlan({ ...currentPlan, age: e.target.value })}
                        className="w-full p-2 rounded-lg border border-gray-200 bg-white"
                      >
                        <option>3-4 tuổi (Bé)</option>
                        <option>4-5 tuổi (Nhỡ)</option>
                        <option>5-6 tuổi (Lớn)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <span className="font-bold text-gray-500">Thời lượng</span>
                      <input
                        type="text"
                        value={currentPlan.duration}
                        onChange={(e) => setCurrentPlan({ ...currentPlan, duration: e.target.value })}
                        className="w-full p-2 rounded-lg border border-gray-200"
                      />
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col space-y-1.5 min-h-[400px]">
                    <span className="text-xs font-bold text-gray-500">Nội dung văn bản giáo án</span>
                    <textarea
                      value={currentPlan.content}
                      onChange={(e) => setCurrentPlan({ ...currentPlan, content: e.target.value })}
                      className="w-full flex-1 p-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-xs leading-relaxed resize-none h-[450px]"
                      placeholder="Viết giáo án theo cấu trúc Markdown ở đây..."
                    />
                  </div>
                </div>

                {/* Preview Panel (6 cols) */}
                <div className="lg:col-span-6 bg-white p-6 sm:p-10 rounded-3xl shadow-md border border-emerald-100 overflow-y-auto max-h-[630px] flex flex-col">
                  <h3 className="font-extrabold text-gray-900 border-b pb-2 flex items-center gap-2 text-sm uppercase tracking-wide mb-4">
                    <CheckCircle className="w-4 h-4 text-emerald-600" /> Xem thử kết quả hiển thị (Real-time Preview)
                  </h3>
                  <div className="flex-1 prose max-w-none text-gray-800 text-sm">
                    <MarkdownRenderer content={currentPlan.content} />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 6. LIBRARY VIEW */}
          {view === "library" && (
            <motion.div
              key="library"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-emerald-950 flex items-center gap-2">
                    <FolderOpen className="w-6 h-6 text-emerald-600" /> Thư viện Giáo án mầm non
                  </h2>
                  <p className="text-xs text-gray-500">Xem và quản lý toàn bộ các giáo án STEAM đã soạn lập</p>
                </div>
                <button
                  onClick={() => {
                    resetForm();
                    setView("create");
                  }}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-sm transition-all flex items-center gap-1.5 self-start"
                >
                  <Plus className="w-4 h-4 stroke-[3]" /> Tạo giáo án mới
                </button>
              </div>

              {/* Search and Filters Bar */}
              <div className="bg-white p-4 rounded-3xl shadow-xs border border-emerald-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Search input */}
                <div className="md:col-span-6 relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Tìm kiếm bài học, chủ đề..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                    <Search className="w-4 h-4" />
                  </div>
                </div>

                {/* Model filter */}
                <div className="md:col-span-3">
                  <select
                    value={filterModel}
                    onChange={(e) => setFilterModel(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold cursor-pointer"
                  >
                    <option value="all">Tất cả mô hình (5E & EDP)</option>
                    <option value="5E">Mô hình 5E</option>
                    <option value="EDP">Mô hình EDP (Kỹ thuật)</option>
                  </select>
                </div>

                {/* Age filter */}
                <div className="md:col-span-3">
                  <select
                    value={filterAge}
                    onChange={(e) => setFilterAge(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold cursor-pointer"
                  >
                    <option value="all">Tất cả độ tuổi</option>
                    <option value="3-4 tuổi (Bé)">3-4 tuổi</option>
                    <option value="4-5 tuổi (Nhỡ)">4-5 tuổi</option>
                    <option value="5-6 tuổi (Lớn)">5-6 tuổi</option>
                  </select>
                </div>
              </div>

              {/* Plans List Grid */}
              {filteredPlans.length === 0 ? (
                <div className="py-20 text-center bg-white border border-gray-100 rounded-3xl space-y-4">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-400">
                    <Search className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-gray-900 text-lg">Không tìm thấy kết quả</h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">Thử đổi từ khóa tìm kiếm hoặc bỏ các bộ lọc để hiển thị nhiều giáo án hơn.</p>
                  </div>
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setFilterModel("all");
                      setFilterAge("all");
                    }}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-xs transition"
                  >
                    Xóa tất cả bộ lọc
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPlans.map((plan) => (
                    <div
                      key={plan.id}
                      onClick={() => handleViewPlan(plan)}
                      className="bg-white border border-gray-100 hover:border-emerald-300 hover:shadow-md cursor-pointer rounded-3xl p-5 shadow-xs transition-all flex flex-col justify-between h-56 relative group"
                    >
                      <div className="space-y-3">
                        {/* Title & model tag */}
                        <div className="flex items-start justify-between gap-2">
                          <span className={`px-2.5 py-1 rounded-lg text-3xs font-black tracking-wider uppercase inline-block border shrink-0 ${
                            plan.model === "5E"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : "bg-teal-50 text-teal-700 border-teal-100"
                          }`}>
                            {plan.model}
                          </span>
                          <span className="text-3xs text-gray-400 font-bold">{plan.createdAt}</span>
                        </div>

                        <div className="space-y-1">
                          <h4 className="font-extrabold text-gray-900 text-base line-clamp-2 leading-snug group-hover:text-emerald-700 transition">
                            {plan.name}
                          </h4>
                          <p className="text-xs text-gray-500 font-medium">Chủ đề: {plan.topic}</p>
                        </div>
                      </div>

                      {/* Footer tags and hover controls */}
                      <div className="border-t pt-4 flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-2">
                          <span className="bg-gray-50 px-2 py-0.5 rounded-md">{plan.age}</span>
                          <span>•</span>
                          <span className="bg-gray-50 px-2 py-0.5 rounded-md">{plan.duration}</span>
                        </div>

                        <div className="flex items-center gap-1.5 no-print">
                          <button
                            onClick={(e) => handleStartEdit(plan, e)}
                            className="p-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg transition"
                            title="Chỉnh sửa giáo án"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeletePlan(plan.id, e)}
                            className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition"
                            title="Xóa giáo án"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="py-6 border-t bg-white mt-12 no-print shrink-0 text-center text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>&copy; 2026 Trình Thiết Kế Hoạt Động STEAM 5E-EDP. Thiết kế dành riêng cho Giáo viên mầm non Việt Nam.</p>
          <div className="flex items-center gap-4 text-emerald-600 font-bold">
            <button onClick={() => setView("dashboard")} className="hover:underline">Bảng điều khiển</button>
            <span>•</span>
            <button onClick={() => setView("library")} className="hover:underline">Thư viện của tôi</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
