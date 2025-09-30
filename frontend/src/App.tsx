import "./App.css";
import API_BASE_URL from "./config";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import { LoginForm } from "./components/LoginForm";
import { RegistrationForm } from "./components/RegistrationForm";
import { AdminPanel } from "./components/AdminPanel";
import { FileStorage } from "./components/FileStorage";
import { Navbar } from "./components/NavBar";
import { ProtectedRoute } from "./components/ProtectedRoute";

const App = () => {
  const [role, setRole] = useState<string>(localStorage.getItem("role") ?? "");
  const [isSuperuser, setIsSuperuser] = useState<boolean>(false);

  // Функция выхода из системы
  const handleLogout = async () => {
    const response = await fetch(`${API_BASE_URL}/auth/token/logout/`, {
      method: "POST",
      headers: {
        Authorization: `Token ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Не удалось выйти.");
    }

    localStorage.removeItem("token");
    localStorage.removeItem("id_user");
    localStorage.removeItem("role");
    setRole("");
    setIsSuperuser(false);
    console.log("Вы успешно вышли.");
  };

  // Обновляет состояние роли пользователя при изменении
  const updateRole = (userRole: string, is_superuser: boolean) => {
    setRole(userRole);
    setIsSuperuser(is_superuser);
  };

  // проверяем наличие роли при загрузке приложения (один раз при монтировании)
  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) {
      setRole(storedRole);
    }
  }, []);

  return (
    <Router>
      <Navbar onLogout={handleLogout} role={role} is_superuser={isSuperuser} />
      <Routes>
        <Route
          path="/"
          element={
            <div className="wrap">
              <h1>Облачное хранилище mcloud</h1>
              <div className="border_text">
                <p>
                  Приложение позволяет пользователям отображать, загружать,
                  отправлять, скачивать и переименовывать файлы.
                </p>
                <p>
                  &copy; 2025 mcloud. Проект не предназначен для коммерческого
                  применения
                  <br />
                  и является проектной работой для закрепления теоретических
                  знаний
                  <br />
                  полученных в процессе обучения.
                </p>
              </div>
            </div>
          }
        />
        <Route path="/signin" element={<LoginForm updateRole={updateRole} />} />
        <Route path="/signup" element={<RegistrationForm />} />
        <Route
          path="/storage/:id_user"
          element={
            <ProtectedRoute>
              <FileStorage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
