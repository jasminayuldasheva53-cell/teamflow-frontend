import { create } from "zustand";

/** Real-time holatlar: kim "в сети", o'qilmagan bildirishnomalar soni */
export const useLive = create((set) => ({
  presence: {}, unread: 0,
  setPresence: (id, v) => set((s) => ({ presence: { ...s.presence, [id]: v } })),
  setUnread: (n) => set({ unread: n }),
  bump: () => set((s) => ({ unread: s.unread + 1 }))
}));
export const usePresenceOf = (u) => {
  const p = useLive((s) => (u ? s.presence[u.id] : undefined)); // barqaror havola qaytaradi (yangi obyekt emas)
  return p ?? { online: !!u?.online, lastSeenAt: u?.lastSeenAt || null };
};
