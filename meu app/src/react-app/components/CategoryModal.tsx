import { useState, useEffect } from "react";
import { X, Circle } from "lucide-react";
import { Category } from "@/shared/types";

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  category?: Category;
}

export default function CategoryModal({ isOpen, onClose, onSuccess, category }: CategoryModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("bg-peach-light");

  const colors = [
    "bg-peach-light",
    "bg-pink-soft",
    "bg-lilac-pastel",
    "bg-success-soft",
    "bg-warning-soft",
    "bg-error-soft",
    "bg-beige-light",
    "bg-cream",
  ];

  useEffect(() => {
    if (category) {
      setName(category.name);
      setColor(category.color || "bg-peach-light");
    } else {
      setName("");
      setColor("bg-peach-light");
    }
  }, [category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = category ? `/api/categories/${category.id}` : "/api/categories";
      const method = category ? "PUT" : "POST";

      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });

      onSuccess();
      onClose();
      setName("");
      setColor("bg-peach-light");
    } catch (error) {
      console.error("Failed to save category:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-text-primary/20 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-warm-white rounded-3xl shadow-soft-lg max-w-md w-full border border-peach-light/30">
        <div className="border-b border-peach-light/30 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-text-primary">
            {category ? "Editar Categoria" : "Nova Categoria"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-warm-gray/50 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Nome da Categoria *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary placeholder-text-light transition-all"
              placeholder="Ex: Trabalho, Estudos, Saúde"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-3">
              Cor
            </label>
            <div className="grid grid-cols-4 gap-3">
              {colors.map((colorClass) => (
                <button
                  key={colorClass}
                  type="button"
                  onClick={() => setColor(colorClass)}
                  className={`w-full aspect-square ${colorClass} rounded-2xl transition-all ${
                    color === colorClass
                      ? "ring-4 ring-peach ring-offset-2 ring-offset-warm-white scale-105 shadow-soft"
                      : "hover:scale-105 shadow-soft"
                  }`}
                />
              ))}
            </div>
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
              {category ? "Salvar" : "Criar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
