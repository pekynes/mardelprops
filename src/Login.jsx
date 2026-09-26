import { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "./firebase";

export default function Login({ onSuccess }) {
  const [modo, setModo] = useState("login"); // "login" | "registro"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const traducirError = (codigo) => {
    switch (codigo) {
      case "auth/invalid-email":
        return "El email no es válido.";
      case "auth/email-already-in-use":
        return "Ya existe una cuenta con ese email.";
      case "auth/weak-password":
        return "La contraseña necesita al menos 6 caracteres.";
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Email o contraseña incorrectos.";
      default:
        return "Algo salió mal. Probá de nuevo.";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      if (modo === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onSuccess?.();
    } catch (err) {
      setError(traducirError(err.code));
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-espuma flex items-center justify-center px-6 font-body">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-atlantico mb-2">
          {modo === "login" ? "Ingresá a tu cuenta" : "Creá tu cuenta"}
        </h1>
        <p className="text-atlantico/70 mb-8">
          {modo === "login"
            ? "Para publicar o administrar tus propiedades."
            : "Para poder publicar tu propiedad en MardelProps."}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-4 py-3 rounded-xl border border-piedra/30 outline-none focus:border-atlantico text-atlantico"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-4 py-3 rounded-xl border border-piedra/30 outline-none focus:border-atlantico text-atlantico"
          />

          {error && <p className="text-ladrillo text-sm">{error}</p>}

          <button
            type="submit"
            disabled={cargando}
            className="bg-atlantico text-espuma font-medium px-6 py-3 rounded-xl hover:bg-atlantico/90 transition-colors disabled:opacity-50"
          >
            {cargando
              ? "Un momento..."
              : modo === "login"
              ? "Ingresar"
              : "Crear cuenta"}
          </button>
        </form>

        <button
          onClick={() => {
            setError("");
            setModo(modo === "login" ? "registro" : "login");
          }}
          className="mt-6 text-sm text-atlantico/70 hover:text-atlantico underline"
        >
          {modo === "login"
            ? "¿No tenés cuenta? Creá una"
            : "¿Ya tenés cuenta? Ingresá"}
        </button>
      </div>
    </div>
  );
}
