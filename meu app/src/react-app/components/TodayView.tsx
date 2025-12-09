import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Plus, Loader2, Sunrise } from "lucide-react";
import { Task } from "@/shared/types";
import TaskCard from "@/react-app/components/TaskCard";
import TaskModal from "@/react-app/components/TaskModal";

export default function TodayView() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const today = format(new Date(), "yyyy-MM-dd");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/tasks?date=${today}`);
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

  const pendingTasks = tasks.filter(t => t.status === "pending");
  const completedTasks = tasks.filter(t => t.status === "completed");

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";
    return "Boa noite";
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 bg-gradient-to-br from-peach-light/40 to-pink-soft/40 rounded-3xl p-6 border border-peach-light/50 shadow-soft">
        <div className="flex items-center space-x-2 mb-2">
          <Sunrise className="w-5 h-5 text-peach" />
          <h2 className="text-sm font-medium text-text-secondary">{getGreeting()}</h2>
        </div>
        <h3 className="text-2xl font-bold text-text-primary mb-1">
          {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
        </h3>
        <p className="text-sm text-text-secondary">
          {completedTasks.length} de {tasks.length} tarefas concluídas
        </p>
        
        {completedTasks.length > 0 && (
          <div className="mt-3 w-full bg-warm-gray/50 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-success-medium to-success-soft rounded-full transition-all duration-500"
              style={{ width: `${(completedTasks.length / tasks.length) * 100}%` }}
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-peach" />
        </div>
      ) : (
        <>
          {pendingTasks.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center">
                <div className="w-2 h-2 rounded-full bg-warning-medium mr-2" />
                Pendentes
              </h3>
              <div className="space-y-3">
                {pendingTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onUpdate={handleTaskUpdate} />
                ))}
              </div>
            </div>
          )}

          {completedTasks.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center">
                <div className="w-2 h-2 rounded-full bg-success-medium mr-2" />
                Concluídas
              </h3>
              <div className="space-y-3">
                {completedTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onUpdate={handleTaskUpdate} />
                ))}
              </div>
            </div>
          )}

          {tasks.length === 0 && (
            <div className="text-center py-16 bg-warm-white rounded-3xl border-2 border-dashed border-peach-light/50">
              <div className="w-16 h-16 bg-gradient-to-br from-peach-light/50 to-pink-soft/50 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Sunrise className="w-8 h-8 text-peach" />
              </div>
              <p className="text-text-secondary mb-2 font-medium">
                Nenhuma tarefa para hoje
              </p>
              <p className="text-sm text-text-light">
                Aproveite para descansar ou planejar seu dia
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
        defaultDate={today}
      />
    </div>
  );
}
