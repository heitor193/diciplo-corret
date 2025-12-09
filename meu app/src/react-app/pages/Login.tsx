import { useAuth } from "@getmocha/users-service/react";
import { CheckCircle2, Target, TrendingUp, Calendar, Sparkles, Heart } from "lucide-react";

export default function LoginPage() {
  const { redirectToLogin } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage-light via-sage to-sage-dark/40">
      <div className="container mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-screen">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-peach-light to-pink-soft mb-6 shadow-soft-lg">
              <Sparkles className="w-10 h-10 text-text-primary" />
            </div>
            <h1 className="text-5xl font-bold text-text-primary mb-4">
              Disciplo
            </h1>
            <p className="text-xl text-text-secondary font-light">
              Organize sua rotina com leveza e gentileza
            </p>
          </div>

          <div className="bg-warm-white/80 backdrop-blur-xl rounded-3xl shadow-soft-lg p-8 mb-8 border border-peach-light/30">
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-success-soft to-success-medium flex items-center justify-center shadow-soft">
                  <Target className="w-6 h-6 text-text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary mb-1">
                    Organize com calma
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Gerencie tarefas, horários e prioridades em um espaço tranquilo
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-peach-light to-peach flex items-center justify-center shadow-soft">
                  <TrendingUp className="w-6 h-6 text-text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary mb-1">
                    Acompanhe seu crescimento
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Visualize seu progresso e celebre pequenas vitórias
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-lilac-pastel to-lilac-medium flex items-center justify-center shadow-soft">
                  <Heart className="w-6 h-6 text-text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary mb-1">
                    Cultive hábitos gentis
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Desenvolva consistência com leveza e autocompaixão
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-soft to-pink-medium flex items-center justify-center shadow-soft">
                  <Calendar className="w-6 h-6 text-text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary mb-1">
                    Planeje com serenidade
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Visualize seu dia de forma clara e organizada
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={redirectToLogin}
              className="w-full py-4 px-6 bg-light-red hover:bg-light-red-hover text-white font-semibold rounded-2xl shadow-soft-md hover:shadow-soft-lg transition-all duration-300 transform hover:scale-[1.01]"
            >
              Entrar com Google
            </button>
          </div>

          <p className="text-center text-sm text-text-light">
            Um espaço calmo para cultivar disciplina e alcançar seus objetivos
          </p>
        </div>
      </div>
    </div>
  );
}
