import { useState } from "react";
import {
  PROMPT_CATEGORIES,
  getTemplatesByCategory,
  getQuickActionTemplates,
  createCustomTemplate,
} from "@/constants/prompt-templates";
import { Button, Input, Card, Badge, Textarea } from "./ui";
import { Modal } from "./ui/Modal";

interface PromptTemplateManagerProps {
  onExecuteTemplate: (
    templateId: string,
    prompt: string,
    provider: string,
  ) => void;
  onClose: () => void;
}

export function PromptTemplateManager({
  onExecuteTemplate,
  onClose,
}: PromptTemplateManagerProps) {
  const [activeCategory, setActiveCategory] = useState("harvesting");
  const [, setShowCustomCreator] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [customProvider, setCustomProvider] = useState("claude");
  const [customCategory, setCustomCategory] = useState("custom");

  const activeTemplates = getTemplatesByCategory(activeCategory);
  const quickTemplates = getQuickActionTemplates();

  const handleCreateCustom = () => {
    if (!customName.trim() || !customPrompt.trim()) return;

    const template = createCustomTemplate(
      customName,
      customPrompt,
      customProvider,
      customCategory,
    );

    onExecuteTemplate(template.id, template.prompt, template.provider);
    setShowCustomCreator(false);
    setCustomName("");
    setCustomPrompt("");
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="🛠️ Prompt Templates"
      size="lg"
    >
      <div>
        <div className="flex gap-2 flex-wrap mb-5">
          {PROMPT_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
              className={`flex flex-col items-center gap-1 px-4 py-2 border transition-all duration-500 ${
                activeCategory === category.id
                  ? "bg-foreground text-background border-foreground"
                  : "bg-white/70 border-foreground/20 hover:bg-muted-bg hover:shadow-card"
              }`}
              style={
                activeCategory === category.id ? {} : { color: category.color }
              }
            >
              <span className="text-lg">{category.icon}</span>
              <span className="text-xs">{category.name}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeCategory === "custom" ? (
            <div className="max-w-md mx-auto">
              <h3 className="font-serif text-xl font-bold foreground mb-5 text-center">
                ✏️ Tạo Template Mới
              </h3>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="template-name"
                    className="block text-sm font-bold foreground mb-2"
                  >
                    Tên Template
                  </label>
                  <Input
                    id="template-name"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Ví dụ: Tóm tắt nhanh"
                    fullWidth
                  />
                </div>

                <div>
                  <label
                    htmlFor="template-prompt"
                    className="block text-sm font-bold foreground mb-2"
                  >
                    Prompt
                  </label>
                  <Textarea
                    id="template-prompt"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    rows={6}
                    placeholder="Sử dụng {content} cho nội dung đã bôi đen..."
                    fullWidth
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="template-provider"
                      className="block text-sm font-bold foreground mb-2"
                    >
                      AI Provider
                    </label>
                    <select
                      id="template-provider"
                      value={customProvider}
                      onChange={(e) => setCustomProvider(e.target.value)}
                      className="w-full px-4 py-2 bg-background border border-foreground/20 text-sm foreground outline-none focus:border-accent"
                    >
                      <option value="chatgpt">ChatGPT</option>
                      <option value="claude">Claude</option>
                      <option value="gemini">Gemini</option>
                      <option value="grok">Grok</option>
                      <option value="deepseek">DeepSeek</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="template-category"
                      className="block text-sm font-bold foreground mb-2"
                    >
                      Danh mục
                    </label>
                    <select
                      id="template-category"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full px-4 py-2 bg-background border border-foreground/20 text-sm foreground outline-none focus:border-accent"
                    >
                      {PROMPT_CATEGORIES.filter((c) => c.id !== "custom").map(
                        (category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleCreateCustom}
                  disabled={!customName.trim() || !customPrompt.trim()}
                  fullWidth
                >
                  ✨ Tạo Template
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {activeTemplates.map((template) => (
                <Card
                  key={template.id}
                  hover
                  className="p-4"
                  style={{ borderColor: template.color }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{template.icon}</span>
                    <span className="font-bold text-sm foreground">
                      {template.name}
                    </span>
                    {template.quickAction && (
                      <Badge variant="accent" size="sm">
                        ⚡
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs muted-fg mb-4 line-clamp-3">
                    {template.description}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="default"
                      size="sm"
                      style={{
                        backgroundColor: template.color + "20",
                        color: template.color,
                      }}
                    >
                      {template.provider.toUpperCase()}
                    </Badge>
                    <Button
                      type="button"
                      onClick={() =>
                        onExecuteTemplate(
                          template.id,
                          template.prompt,
                          template.provider,
                        )
                      }
                      variant="primary"
                      size="sm"
                      style={{ backgroundColor: template.color }}
                    >
                      Thực thi →
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <span className="text-sm font-bold foreground block mb-2">
          ⚡ Quick Actions:
        </span>
        <div className="flex gap-2 flex-wrap">
          {quickTemplates.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() =>
                onExecuteTemplate(
                  template.id,
                  template.prompt,
                  template.provider,
                )
              }
              className="w-12 h-12 border border-foreground/20 cursor-pointer flex items-center justify-center text-xl transition-all duration-500 hover:scale-110 hover:shadow-card"
              style={{
                backgroundColor: template.color + "20",
              }}
              title={template.name}
            >
              {template.icon}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
