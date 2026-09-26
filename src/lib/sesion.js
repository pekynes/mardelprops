import { signInAnonymously } from "firebase/auth";
import { auth } from "../firebase";

// Permite publicar sin crear cuenta: si no hay sesión, entra como anónimo.
export async function asegurarUsuario() {
  if (auth.currentUser) return auth.currentUser;
  const cred = await signInAnonymously(auth);
  return cred.user;
}
