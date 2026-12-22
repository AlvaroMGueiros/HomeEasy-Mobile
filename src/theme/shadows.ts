// Sombras em camadas: um contato curto e uma sombra longa e difusa. Cartões não têm contorno.
export const shadows = {
  card: '0 1px 2px rgba(16, 45, 45, 0.05), 0 8px 20px -12px rgba(16, 45, 45, 0.24)',
  lift: '0 2px 4px rgba(16, 45, 45, 0.05), 0 18px 36px -16px rgba(16, 45, 45, 0.32)',
  float: '0 2px 6px rgba(16, 45, 45, 0.06), 0 30px 60px -28px rgba(16, 45, 45, 0.45)',
  button: '0 10px 22px -12px rgba(3, 72, 84, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
} as const;
