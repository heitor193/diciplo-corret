import { useEffect, useState } from "react";
import { Loader2, TrendingUp, CheckCircle2, Flame, Calendar, Sparkles } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { DailyStats } from "@/shared/types";

export default function StatsView() {
  const [weeklyStats, setWeeklyStats] = useState<DailyStats[]>([]);
  const [streak, setStreak] = useState(0);
  const [todayStats, setTodayStats] = useState<DailyStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      const [weeklyResponse, streakResponse, todayResponse] = await Promise.all([
        fetch("/api/stats/weekly"),
        fetch("/api/stats/streak"),
        fetch("/api/stats/daily"),
      ]);

      const weekly = await weeklyResponse.json();
      const streakData = await streakResponse.json();
      const today = await todayResponse.json();

      setWeeklyStats(weekly);
      setStreak(streakData.streak);
      setTodayStats(today);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = weeklyStats.map((stat) => ({
    date: new Date(stat.date).toLocaleDateString("pt-BR", { weekday: "short" }),
    Concluídas: stat.tasks_completed,
    Adiadas: stat.tasks_postponed,
    Canceladas: stat.tasks_cancelled,
  }));

  const totalCompleted = weeklyStats.reduce((sum, stat) => sum + stat.tasks_completed, 0);
  const weeklyAverage = weeklyStats.length > 0 ? (totalCompleted / weeklyStats.length).toFixed(1) : "0";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-peach" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-text-primary mb-1">
          Estatísticas
        </h2>
        <p className="text-sm text-text-secondary">
          Acompanhe seu progresso e celebre suas conquistas
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-success-soft to-success-medium/80 rounded-2xl p-5 text-text-primary shadow-soft">
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-sm font-medium">Hoje</span>
          </div>
          <div className="text-3xl font-bold">{todayStats?.tasks_completed || 0}</div>
          <div className="text-sm opacity-80 mt-1">tarefas concluídas</div>
        </div>

        <div className="bg-gradient-to-br from-warning-soft to-warning-medium/80 rounded-2xl p-5 text-text-primary shadow-soft">
          <div className="flex items-center space-x-2 mb-2">
            <Flame className="w-5 h-5" />
            <span className="text-sm font-medium">Sequência</span>
          </div>
          <div className="text-3xl font-bold">{streak}</div>
          <div className="text-sm opacity-80 mt-1">dias produtivos</div>
        </div>

        <div className="bg-gradient-to-br from-lilac-pastel to-lilac-medium/80 rounded-2xl p-5 text-text-primary shadow-soft">
          <div className="flex items-center space-x-2 mb-2">
            <Calendar className="w-5 h-5" />
            <span className="text-sm font-medium">Semana</span>
          </div>
          <div className="text-3xl font-bold">{totalCompleted}</div>
          <div className="text-sm opacity-80 mt-1">tarefas concluídas</div>
        </div>

        <div className="bg-gradient-to-br from-pink-soft to-pink-medium/80 rounded-2xl p-5 text-text-primary shadow-soft">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm font-medium">Média</span>
          </div>
          <div className="text-3xl font-bold">{weeklyAverage}</div>
          <div className="text-sm opacity-80 mt-1">por dia</div>
        </div>
      </div>

      <div className="bg-warm-white rounded-2xl border-2 border-peach-light/30 p-6 shadow-soft mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-6">
          Desempenho Semanal
        </h3>

        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F7EEDB" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#9D8E8E", fontSize: 12 }}
                tickLine={{ stroke: "#F7EEDB" }}
              />
              <YAxis
                tick={{ fill: "#9D8E8E", fontSize: 12 }}
                tickLine={{ stroke: "#F7EEDB" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFCF9",
                  border: "1px solid #FFD9C8",
                  borderRadius: "12px",
                  padding: "12px",
                }}
              />
              <Bar dataKey="Concluídas" fill="#B8E6D5" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Adiadas" fill="#FFE4B8" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Canceladas" fill="#FFCDC8" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-text-secondary">
            Comece a completar tarefas para ver suas estatísticas
          </div>
        )}
      </div>

      <div className="bg-gradient-to-br from-peach-light/40 to-pink-soft/40 rounded-2xl border-2 border-peach-light/50 p-6 shadow-soft">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-peach-light to-pink-soft rounded-2xl flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-1">
              Continue assim!
            </h3>
            <p className="text-sm text-text-secondary">
              {streak > 0
                ? `Você está em uma sequência de ${streak} dia${streak > 1 ? "s" : ""}. Cada pequeno passo conta! ✨`
                : "Complete suas tarefas diariamente para construir uma sequência produtiva com gentileza."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
