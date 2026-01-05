import { create } from "zustand";

type Mode = "login" | "register";

type OpenOptions = {
  afterAuthPath?: string; // ex: "/(tabs)/order-details"
};

type AuthModalState = {
  visible: boolean;
  mode: Mode;
  afterAuthPath: string | null;

  openLogin: (opts?: OpenOptions) => void;
  openRegister: (opts?: OpenOptions) => void;
  close: () => void;
  clearAfterAuthPath: () => void;
};

export const useAuthModalStore = create<AuthModalState>((set) => ({
  visible: false,
  mode: "login",
  afterAuthPath: null,

  openLogin: (opts) =>
    set({
      visible: true,
      mode: "login",
      afterAuthPath: opts?.afterAuthPath ?? null,
    }),

  openRegister: (opts) =>
    set({
      visible: true,
      mode: "register",
      afterAuthPath: opts?.afterAuthPath ?? null,
    }),

  close: () => set({ visible: false }),
  clearAfterAuthPath: () => set({ afterAuthPath: null }),
}));
