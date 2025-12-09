import { useState, useEffect } from "react";
import { X, Circle } from "lucide-react";
import { Task, Category } from "@/shared/types";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  task?: Task;
  defaultDate?: string;
}

export default function TaskModal({ isOpen, onClose, onSuccess, task, defaultDate }: TaskModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category_id: "",
    start_time: "",
    duration_minutes: "",
    priority: "medium" as const,
    recurrence: "",
    due_date: defaultDate || "",
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || "",
        category_id: task.category_id?.toString() || "",
        start_time: task.start_time || "",
        duration_minutes: task.duration_minutes?.toString() || "",
        priority: task.priority,
        recurrence: task.recurrence || "",
        due_date: task.due_date || "",
      });
    } else {
      setFormData({
        title: "",
        description: "",
        category_id: "",
        start_time: "",
        duration_minutes: "",
        priority: "medium",
        recurrence: "",
        due_date: defaultDate || "",
      });
    }
  }, [task, defaultDate]);

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      ...formData,
      category_id: formData.category_id ? parseInt(formData.category_id) : undefined,
      duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : undefined,
    };

    try {
      const url = task ? `/api/tasks/${task.id}` : "/api/tasks";
      const method = task ? "PUT" : "POST";

      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Failed to save task:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-text-primary/20 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-warm-white rounded-3xl shadow-soft-lg max-w-lg w-full max-h-[90vh] overflow-y-auto border border-peach-light/30">
        <div className="sticky top-0 bg-warm-white border-b border-peach-light/30 px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <h2 className="text-xl font-bold text-text-primary">
            {task ? "Editar Tarefa" : "Nova Tarefa"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-warm-gray/50 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Título *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary placeholder-text-light transition-all"
              placeholder="Digite o título da tarefa"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Descrição
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary placeholder-text-light transition-all"
              rows={3}
              placeholder="Adicione observações"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Categoria
            </label>
            <select
              value={formData.category_id}
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary transition-all"
            >
              <option value="">Sem categoria</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Horário
              </label>
              <input
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Duração (min)
              </label>
              <input
                type="number"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary transition-all"
                placeholder="30"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-3">
              Prioridade
            </label>
            <div className="flex space-x-3">
              {[
                { value: "low", label: "Baixa", color: "success-soft" },
                { value: "medium", label: "Média", color: "warning-soft" },
                { value: "high", label: "Alta", color: "error-soft" },
              ].map((priority) => (
                <button
                  key={priority.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: priority.value as any })}
                  className={`flex-1 px-4 py-3 rounded-2xl border-2 transition-all ${
                    formData.priority === priority.value
                      ? "border-peach bg-peach-light/30"
                      : "border-peach-light/30 hover:border-peach-light/60 bg-cream-light"
                  }`}
                >
                  <Circle className={`w-3 h-3 bg-${priority.color} rounded-full mx-auto mb-1`} fill="currentColor" />
                  <span className="text-sm text-text-primary font-medium">{priority.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Data
            </label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Repetição
            </label>
            <select
              value={formData.recurrence}
              onChange={(e) => setFormData({ ...formData, recurrence: e.target.value })}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary transition-all"
            >
              <option value="">Não repetir</option>
              <option value="daily">Diariamente</option>
              <option value="weekly">Semanalmente</option>
              <option value="monthly">Mensalmente</option>
            </select>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-peach-light/50 rounded-2xl text-text-secondary hover:bg-warm-gray/50 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-light-red hover:bg-light-red-hover text-white font-semibold rounded-2xl shadow-soft transition-all"
            >
              {task ? "Salvar" : "Criar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
