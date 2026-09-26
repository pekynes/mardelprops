import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import Home from "./Home";
import Login from "./Login";
import PublicarPropiedad from "./PublicarPropiedad";
import Listado from "./Listado";
import Ficha from "./Ficha";
import AdminPanel from "./AdminPanel";
import MisPublicaciones from "./MisPublicaciones";

function HomeConSesion({ usuario }) {
  const navigate = useNavigate();

  // Publicar ya no exige cuenta: se entra directo al formulario
  const handlePublicar = () => {
    navigate("/publicar");
  };

  return (
    <Home
      usuario={usuario}
      onPublicarClick={handlePublicar}
      onCerrarSesion={() => signOut(auth)}
    />
  );
}

function LoginConRedireccion() {
  const navigate = useNavigate();
  return <Login onSuccess={() => navigate("/publicar")} />;
}

function PublicarSinCuenta() {
  const navigate = useNavigate();
  return <PublicarPropiedad onPublicado={() => navigate("/")} />;
}

function App() {
  const [usuario, setUsuario] = useState(undefined);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUsuario(u);
      setCargandoSesion(false);
    });
    return unsubscribe;
  }, []);

  if (cargandoSesion) return null;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeConSesion usuario={usuario} />} />
        <Route path="/ingresar" element={<LoginConRedireccion />} />
        <Route path="/publicar" element={<PublicarSinCuenta />} />
        <Route path="/mis-publicaciones" element={<MisPublicaciones />} />
        <Route path="/temporario" element={<Listado tipo="temporario" />} />
        <Route path="/permanente" element={<Listado tipo="permanente" />} />
        <Route path="/propiedad/:id" element={<Ficha />} />
        <Route path="/admin" element={<AdminPanel usuario={usuario} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
