export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  category: "harvesting" | "web-features" | "synthesis" | "learning" | "custom";
  provider: "chatgpt" | "claude" | "gemini" | "grok" | "deepseek" | "auto";
  prompt: string;
  icon: string;
  color: string;
  quickAction?: boolean;
}

export interface PromptTemplateCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  templates: PromptTemplate[];
}

export const DEFAULT_PROMPT_TEMPLATES: Record<string, PromptTemplate> = {
  // GROUP 1: Super Scraping (Bypass Anti-bot)
  infinite_scroll_harvester: {
    id: "infinite_scroll_harvester",
    name: "Trải thảm thu thập",
    description: "Thu thập comments/messages trong infinite scroll",
    category: "harvesting",
    provider: "gemini", // Gemini có context window lên tới 2M token
    prompt:
      "Đọc và tóm tắt {count} comments/messages sau. Phân tích thành 3-5 luồng ý kiến chính, kèm ví dụ cụ thể từ mỗi luồng.\n\n{content}",
    icon: "🎬",
    color: "#ef4444",
    quickAction: true,
  },

  intranet_reader: {
    id: "intranet_reader",
    name: "Đọc nội bộ",
    description: "Đọc và xử lý nội dung từ Jira/Trello/Slack",
    category: "harvesting",
    provider: "claude", // Claude giỏi code và logic
    prompt:
      "Dựa trên nội dung nội bộ sau:\n1. Tóm tắt task/thông tin chính\n2. Viết test case/tin nhắn phù hợp\n3. Gợi ý hành động tiếp theo\n\n{content}",
    icon: "🏢",
    color: "#3b82f6",
    quickAction: true,
  },

  paywall_bypass: {
    id: "paywall_bypass",
    name: "Bỏ qua paywall",
    description: "Trích xuất nội dung từ bài báo có paywall",
    category: "harvesting",
    provider: "claude",
    prompt:
      "Tóm tắt bài viết sau thành một trang sổ tay đẹp, giữ lại ý chính, ví dụ, và kết luận. Bỏ qua các popup quảng cáo, tập trung vào nội dung chính.\n\n{content}",
    icon: "📰",
    color: "#8b5cf6",
  },

  // GROUP 2: Web AI Features (Not available via API)
  vision_clipper: {
    id: "vision_clipper",
    name: "Cắt màn hình cho Vision",
    description: "Gửi ảnh đã crop cho AI Vision phân tích",
    category: "web-features",
    provider: "chatgpt",
    prompt:
      "Trích xuất dữ liệu từ ảnh/biểu đồ này thành:\n1. Bảng markdown (nếu là biểu đồ)\n2. Code tái tạo UI này (nếu là giao diện)\n3. Tóm tắt nội dung chính\n\n{image}",
    icon: "✂️",
    color: "#f59e0b",
  },

  artifact_pinner: {
    id: "artifact_pinner",
    name: "Ghim Artifacts",
    description: "Lưu Artifacts của Claude/Canvas của ChatGPT vào workspace",
    category: "web-features",
    provider: "claude",
    prompt:
      "Lưu kết quả này vào workspace dưới dạng note động. Giữ nguyên định dạng code/markdown.\n\n{artifact}",
    icon: "📌",
    color: "#ec4899",
    quickAction: true,
  },

  canvas_pinner: {
    id: "canvas_pinner",
    name: "Ghim Canvas",
    description: "Lưu Python Code Interpreter kết quả",
    category: "web-features",
    provider: "chatgpt",
    prompt:
      "Lưu code/output này vào workspace. Giữ nguyên format code.\n\n{canvas}",
    icon: "🐍",
    color: "#10b981",
  },

  // GROUP 3: Multi-source Synthesis
  frankenstein_merger: {
    id: "frankenstein_merger",
    name: "Frankenstein merger",
    description: "Ghép nối thông tin từ nhiều nguồn",
    category: "synthesis",
    provider: "claude",
    prompt:
      "Viết một bài blog tổng hợp từ các nguồn sau. Giữ giọng văn chuyên nghiệp, có dẫn chứng cụ thể, và kết luận góc nhìn thực tế.\n\nNGUỒN 1 (YouTube Transcript):\n{source1}\n\nNGUỒN 2 (Bài báo gốc):\n{source2}\n\nNGUỒN 3 (Reddit/Dân số thực tế):\n{source3}",
    icon: "🧟",
    color: "#6366f1",
  },

  ghost_engager: {
    id: "ghost_engager",
    name: "Brainstorm Reply",
    description: "Tạo comment/đáp phản hồi sâu sắc cho mạng xã hội",
    category: "synthesis",
    provider: "claude",
    prompt:
      "Dựa trên bài đăng sau, tạo 3 câu bình luận có chiều sâu khác nhau:\n1. Câu khen ngợi cụ thể + mở rộng nội dung\n2. Câu phản biện lịch sự + đặt câu hỏi mở\n3. Câu đồng cảm + chia sẻ kinh nghiệm cá nhân\n\nBÀI ĐĂNG:\n{post}",
    icon: "👻",
    color: "#f97316",
    quickAction: true,
  },

  // GROUP 4: Personalized Learning
  flashcard_generator: {
    id: "flashcard_generator",
    name: "Tạo Flashcard",
    description: "Chuyển text thành cặp Hỏi-Đáp để ôn tập",
    category: "learning",
    provider: "claude",
    prompt:
      "Chuyển nội dung sau thành 5-10 cặp Flashcard (Câu hỏi - Câu trả lời). Format mỗi flashcard như:\n\n## Flashcard {n}\n❓ Câu hỏi:\n{câu hỏi}\n\n✅ Câu trả lời:\n{câu trả lời}\n\nNỘI DUNG:\n{content}",
    icon: "🎴",
    color: "#22c55e",
  },

  glossary_tooltip: {
    id: "glossary_tooltip",
    name: "Giải thích thuật ngữ",
    description: "Giải thích từ khóa trong ngữ cảnh",
    category: "learning",
    provider: "claude",
    prompt:
      "Giải thích từ khóa '[{keyword}] trong ngữ cảnh của đoạn văn sau. Ngắn gọn trong 2 câu, dễ hiểu.\n\nĐOẠN VĂN:\n{context}",
    icon: "📖",
    color: "#0ea5e9",
  },

  // GROUP 5: Custom User Templates
  custom_template: {
    id: "custom_template",
    name: "Tùy chỉnh",
    description: "Template tự do người dùng tạo",
    category: "custom",
    provider: "auto",
    prompt: "{prompt}",
    icon: "✏️",
    color: "#64748b",
  },
};

export const PROMPT_CATEGORIES: PromptTemplateCategory[] = [
  {
    id: "harvesting",
    name: "Thu thập dữ liệu",
    description:
      "Bypass anti-bot và thu thập nội dung từ các trang khó truy cập",
    icon: "🎬",
    color: "#ef4444",
    templates: [
      DEFAULT_PROMPT_TEMPLATES.infinite_scroll_harvester,
      DEFAULT_PROMPT_TEMPLATES.intranet_reader,
      DEFAULT_PROMPT_TEMPLATES.paywall_bypass,
    ],
  },
  {
    id: "web-features",
    name: "Tính năng Web AI",
    description: "Sử dụng các tính năng chỉ có trên giao diện web",
    icon: "✨",
    color: "#f59e0b",
    templates: [
      DEFAULT_PROMPT_TEMPLATES.vision_clipper,
      DEFAULT_PROMPT_TEMPLATES.artifact_pinner,
      DEFAULT_PROMPT_TEMPLATES.canvas_pinner,
    ],
  },
  {
    id: "synthesis",
    name: "Tổng hợp đa nguồn",
    description: "Ghép nối và xử lý thông tin từ nhiều nguồn khác nhau",
    icon: "🧟",
    color: "#6366f1",
    templates: [
      DEFAULT_PROMPT_TEMPLATES.frankenstein_merger,
      DEFAULT_PROMPT_TEMPLATES.ghost_engager,
    ],
  },
  {
    id: "learning",
    name: "Học thuật cá nhân",
    description: "Công cụ học tập và ghi nhớ thông minh",
    icon: "📚",
    color: "#22c55e",
    templates: [
      DEFAULT_PROMPT_TEMPLATES.flashcard_generator,
      DEFAULT_PROMPT_TEMPLATES.glossary_tooltip,
    ],
  },
  {
    id: "custom",
    name: "Tùy chỉnh",
    description: "Template do bạn tự tạo",
    icon: "✏️",
    color: "#64748b",
    templates: [DEFAULT_PROMPT_TEMPLATES.custom_template],
  },
];

export function getPromptTemplate(id: string): PromptTemplate | undefined {
  return DEFAULT_PROMPT_TEMPLATES[id];
}

export function getTemplatesByCategory(category: string): PromptTemplate[] {
  const categoryData = PROMPT_CATEGORIES.find((c) => c.id === category);
  return categoryData?.templates || [];
}

export function getAllTemplates(): PromptTemplate[] {
  return Object.values(DEFAULT_PROMPT_TEMPLATES);
}

export function getQuickActionTemplates(): PromptTemplate[] {
  return Object.values(DEFAULT_PROMPT_TEMPLATES).filter((t) => t.quickAction);
}

export function createCustomTemplate(
  name: string,
  prompt: string,
  provider: string,
  category: string,
): PromptTemplate {
  return {
    id: `custom_${Date.now()}`,
    name,
    description: "Template do người dùng tạo",
    category: category as PromptTemplate["category"],
    provider: provider as PromptTemplate["provider"],
    prompt,
    icon: "✏️",
    color: "#64748b",
  };
}
