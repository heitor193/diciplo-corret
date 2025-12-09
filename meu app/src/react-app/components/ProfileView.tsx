import { useEffect, useState } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { Loader2, LogOut, User, Target, FileText, Save, Heart } from "lucide-react";
import { UserProfile } from "@/shared/types";

export default function ProfileView() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    goals: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/profile");
      const data = await response.json();
      setProfile(data);
      setFormData({
        name: data.name || "",
        bio: data.bio || "",
        goals: data.goals || "",
      });
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      await fetchProfile();
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (!confirm("Tem certeza que deseja sair?")) return;
    await logout();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-peach" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-text-primary mb-1">
          Perfil
        </h2>
        <p className="text-sm text-text-secondary">
          Gerencie suas informações pessoais
        </p>
      </div>

      <div className="bg-warm-white rounded-2xl border-2 border-peach-light/30 p-6 mb-6 shadow-soft">
        <div className="flex items-center space-x-4 mb-6 pb-6 border-b border-peach-light/30">
          {user?.google_user_data.picture ? (
            <img
              src={user.google_user_data.picture}
              alt="Profile"
              className="w-20 h-20 rounded-full ring-4 ring-peach-light/40"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-peach-light to-pink-soft flex items-center justify-center text-text-primary text-2xl font-bold">
              {user?.google_user_data.given_name?.[0] || "U"}
            </div>
          )}
          <div>
            <h3 className="text-xl font-bold text-text-primary">
              {user?.google_user_data.name || "Usuário"}
            </h3>
            <p className="text-sm text-text-secondary">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-text-primary mb-2">
              <User className="w-4 h-4" />
              <span>Nome de exibição</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary placeholder-text-light transition-all"
              placeholder="Como você gostaria de ser chamado?"
            />
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-text-primary mb-2">
              <FileText className="w-4 h-4" />
              <span>Biografia</span>
            </label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary placeholder-text-light transition-all"
              rows={3}
              placeholder="Conte um pouco sobre você"
            />
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-text-primary mb-2">
              <Target className="w-4 h-4" />
              <span>Metas pessoais</span>
            </label>
            <textarea
              value={formData.goals}
              onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
              className="w-full px-4 py-3 bg-cream-light border border-peach-light/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-peach-light focus:border-transparent text-text-primary placeholder-text-light transition-all"
              rows={4}
              placeholder="Quais são seus objetivos?"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-light-red hover:bg-light-red-hover disabled:bg-warm-gray text-white font-semibold rounded-2xl shadow-soft transition-all flex items-center justify-center space-x-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Salvar Alterações</span>
              </>
            )}
          </button>
        </form>
      </div>

      <div className="bg-warm-white rounded-2xl border-2 border-peach-light/30 p-6 shadow-soft mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center">
          <Heart className="w-5 h-5 mr-2 text-pink-soft" />
          Conta
        </h3>
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-error-soft hover:bg-error-medium text-text-primary font-medium rounded-2xl transition-all flex items-center justify-center space-x-2"
        >
          <LogOut className="w-5 h-5" />
          <span>Sair da conta</span>
        </button>
      </div>

      <div className="text-center text-sm text-text-light">
        Membro desde {profile && new Date(profile.created_at).toLocaleDateString("pt-BR")}
      </div>
    </div>
  );
}
