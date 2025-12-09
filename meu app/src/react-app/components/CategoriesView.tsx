import { useEffect, useState } from "react";
import { Plus, Loader2, Edit, Trash2, FolderKanban, Tag } from "lucide-react";
import { Category } from "@/shared/types";
import CategoryModal from "@/react-app/components/CategoryModal";

export default function CategoriesView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | undefined>();

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/categories");
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir esta categoria?")) return;

    try {
      await fetch(`/api/categories/${id}`, { method: "DELETE" });
      fetchCategories();
    } catch (error) {
      console.error("Failed to delete category:", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-text-primary mb-1">
          Categorias
        </h2>
        <p className="text-sm text-text-secondary">
          Organize suas tarefas em categorias personalizadas
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-peach" />
        </div>
      ) : (
        <>
          {categories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="bg-warm-white rounded-2xl border-2 border-peach-light/30 p-5 hover:shadow-soft-md transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-12 h-12 rounded-2xl ${
                          category.color || "bg-peach-light"
                        } flex items-center justify-center shadow-soft`}
                      >
                        <Tag className="w-5 h-5 text-text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg text-text-primary">
                        {category.name}
                      </h3>
                    </div>

                    <div className="flex space-x-1">
                      <button
                        onClick={() => {
                          setEditingCategory(category);
                          setIsModalOpen(true);
                        }}
                        className="p-2 hover:bg-warm-gray/50 rounded-xl transition-colors"
                      >
                        <Edit className="w-4 h-4 text-text-secondary" />
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="p-2 hover:bg-error-soft/30 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-error-medium" />
                      </button>
                    </div>
                  </div>

                  <div className="text-sm text-text-light">
                    Criada em {new Date(category.created_at).toLocaleDateString("pt-BR")}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-warm-white rounded-3xl border-2 border-dashed border-peach-light/50">
              <div className="w-16 h-16 bg-gradient-to-br from-peach-light/50 to-pink-soft/50 rounded-full mx-auto mb-4 flex items-center justify-center">
                <FolderKanban className="w-8 h-8 text-peach" />
              </div>
              <p className="text-text-secondary mb-2 font-medium">
                Nenhuma categoria criada
              </p>
              <p className="text-sm text-text-light">
                Crie categorias para organizar melhor suas tarefas
              </p>
            </div>
          )}
        </>
      )}

      <button
        onClick={() => {
          setEditingCategory(undefined);
          setIsModalOpen(true);
        }}
        className="fixed bottom-20 right-6 w-14 h-14 bg-light-red hover:bg-light-red-hover text-white rounded-full shadow-soft-lg hover:shadow-soft-md flex items-center justify-center transition-all duration-300 hover:scale-105"
      >
        <Plus className="w-6 h-6" strokeWidth={2.5} />
      </button>

      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(undefined);
        }}
        onSuccess={fetchCategories}
        category={editingCategory}
      />
    </div>
  );
}
