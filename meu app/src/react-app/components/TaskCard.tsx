import { useState } from "react";
import { Clock, Repeat, MoreVertical, Check, X, Calendar, Trash2, Edit, Circle } from "lucide-react";
import { Task } from "@/shared/types";
import { format } from "date-fns";
import TaskModal from "@/react-app/components/TaskModal";

interface TaskCardProps {
  task: Task;
  onUpdate: () => void;
}

export default function TaskCard({ task, onUpdate }: TaskCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const priorityConfig = {
    low: { bg: "bg-success-soft", text: "text-text-primary" },
    medium: { bg: "bg-warning-soft", text: "text-text-primary" },
    high: { bg: "bg-error-soft", text: "text-text-primary" },
  };

  const statusConfig = {
    pending: "bg-warm-white border-peach-light/50",
    completed: "bg-success-soft/30 border-success-medium/40",
    postponed: "bg-warning-soft/30 border-warning-medium/40",
    cancelled: "bg-error-soft/30 border-error-medium/40",
    ignored: "bg-warm-gray border-beige-light opacity-70",
  };

  const handleStatusChange = async (status: Task["status"]) => {
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setShowMenu(false);
      onUpdate();
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja excluir esta tarefa?")) return;
    
    try {
      await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      onUpdate();
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  return (
    <>
      <div className={`${statusConfig[task.status]} rounded-2xl border-2 p-4 transition-all hover:shadow-soft-md`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <button
                onClick={() => handleStatusChange(task.status === "completed" ? "pending" : "completed")}
                className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  task.status === "completed"
                    ? "bg-success-medium border-success-medium"
                    : "border-text-light hover:border-success-medium"
                }`}
              >
                {task.status === "completed" && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
              </button>
              <Circle 
                className={`w-2 h-2 ${priorityConfig[task.priority].bg} rounded-full flex-shrink-0`} 
                fill="currentColor"
              />
              <h3 className={`font-medium text-text-primary ${task.status === "completed" ? "line-through opacity-60" : ""}`}>
                {task.title}
              </h3>
            </div>

            {task.description && (
              <p className="text-sm text-text-secondary mb-2 ml-9">
                {task.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 ml-9 text-xs text-text-light">
              {task.start_time && (
                <div className="flex items-center space-x-1 bg-warm-gray/50 px-2 py-1 rounded-lg">
                  <Clock className="w-3 h-3" />
                  <span>{task.start_time}</span>
                  {task.duration_minutes && <span>· {task.duration_minutes}min</span>}
                </div>
              )}
              {task.due_date && (
                <div className="flex items-center space-x-1 bg-warm-gray/50 px-2 py-1 rounded-lg">
                  <Calendar className="w-3 h-3" />
                  <span>{format(new Date(task.due_date), "dd/MM")}</span>
                </div>
              )}
              {task.recurrence && (
                <div className="flex items-center space-x-1 bg-warm-gray/50 px-2 py-1 rounded-lg">
                  <Repeat className="w-3 h-3" />
                  <span>{task.recurrence}</span>
                </div>
              )}
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 hover:bg-warm-gray/70 rounded-xl transition-colors"
            >
              <MoreVertical className="w-5 h-5 text-text-secondary" />
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-8 z-20 bg-warm-white rounded-2xl shadow-soft-lg border border-peach-light/50 py-1 min-w-[160px]">
                  <button
                    onClick={() => { setIsEditModalOpen(true); setShowMenu(false); }}
                    className="w-full px-4 py-2.5 text-left text-sm text-text-primary hover:bg-warm-gray/50 flex items-center space-x-2 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Editar</span>
                  </button>
                  <button
                    onClick={() => handleStatusChange("postponed")}
                    className="w-full px-4 py-2.5 text-left text-sm text-text-primary hover:bg-warm-gray/50 flex items-center space-x-2 transition-colors"
                  >
                    <Clock className="w-4 h-4" />
                    <span>Adiar</span>
                  </button>
                  <button
                    onClick={() => handleStatusChange("cancelled")}
                    className="w-full px-4 py-2.5 text-left text-sm text-text-primary hover:bg-warm-gray/50 flex items-center space-x-2 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span>Cancelar</span>
                  </button>
                  <div className="border-t border-peach-light/30 my-1" />
                  <button
                    onClick={handleDelete}
                    className="w-full px-4 py-2.5 text-left text-sm text-error-medium hover:bg-error-soft/30 flex items-center space-x-2 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Excluir</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <TaskModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={onUpdate}
        task={task}
      />
    </>
  );
}
