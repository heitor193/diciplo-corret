import { useEffect, useState } from "react";
import { Plus, Loader2, Filter, ListChecks } from "lucide-react";
import { Task } from "@/shared/types";
import TaskCard from "@/react-app/components/TaskCard";
import TaskModal from "@/react-app/components/TaskModal";

export default function AllTasksView() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/tasks");
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleTaskUpdate = async () => {
    await fetchTasks();
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    return task.status === filter;
  });

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-text-primary mb-1">
            Todas as Tarefas
          </h2>
          <p className="text-sm text-text-secondary">
            Gerencie e organize todas suas atividades
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-warm-white rounded-2xl px-3 py-2 border border-peach-light/30 shadow-soft">
          <Filter className="w-4 h-4 text-text-secondary" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="bg-transparent text-sm text-text-primary focus:outline-none"
          >
            <option value="all">Todas</option>
            <option value="pending">Pendentes</option>
            <option value="completed">Concluídas</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-peach" />
        </div>
      ) : (
        <>
          {filteredTasks.length > 0 ? (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <TaskCard key={task.id} task={task} onUpdate={handleTaskUpdate} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-warm-white rounded-3xl border-2 border-dashed border-peach-light/50">
              <div className="w-16 h-16 bg-gradient-to-br from-peach-light/50 to-pink-soft/50 rounded-full mx-auto mb-4 flex items-center justify-center">
                <ListChecks className="w-8 h-8 text-peach" />
              </div>
              <p className="text-text-secondary mb-2 font-medium">
                Nenhuma tarefa encontrada
              </p>
              <p className="text-sm text-text-light">
                Comece criando sua primeira tarefa
              </p>
            </div>
          )}
        </>
      )}

      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-20 right-6 w-14 h-14 bg-light-red hover:bg-light-red-hover text-white rounded-full shadow-soft-lg hover:shadow-soft-md flex items-center justify-center transition-all duration-300 hover:scale-105"
      >
        <Plus className="w-6 h-6" strokeWidth={2.5} />
      </button>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleTaskUpdate}
      />
    </div>
  );
}
