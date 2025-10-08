import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { trpcVanilla } from "@/lib/trpc";

export const authService = {
  // Login com Firebase + Backend
  async login(email: string, password: string) {
    try {
      // Autentica no Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const idToken = await userCredential.user.getIdToken();

      // Salva token no localStorage
      localStorage.setItem("firebase_token", idToken);

      // Sincroniza com backend
      const result = await trpcVanilla.auth.login.mutate({ idToken });

      return {
        user: userCredential.user,
        backendUser: result.user,
      };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  },

  // Registro com Firebase + Backend
  async register(
    email: string,
    password: string,
    name: string,
    phoneNumber: string
  ) {
    try {
      // Cria usuário no Firebase e Backend
      const result = await trpcVanilla.auth.register.mutate({
        email,
        password,
        name,
        phoneNumber,
      });

      // Faz login após registro
      await this.login(email, password);

      return result;
    } catch (error) {
      console.error("Register error:", error);
      throw error;
    }
  },

  // Logout
  async signOut() {
    try {
      await firebaseSignOut(auth);
      localStorage.removeItem("firebase_token");
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    }
  },

  // Observa mudanças no estado de autenticação
  onAuthStateChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  },

  // Pega o token atual
  async getCurrentToken() {
    const user = auth.currentUser;
    if (!user) return null;
    return await user.getIdToken();
  },

  // Renova o token
  async refreshToken() {
    const user = auth.currentUser;
    if (!user) return null;

    const token = await user.getIdToken(true); // força renovação
    localStorage.setItem("firebase_token", token);
    return token;
  },
};
