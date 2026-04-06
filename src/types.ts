export type TeaType =
  | "green"
  | "black"
  | "oolong"
  | "white"
  | "herbal"
  | "pu-erh"
  | "other";

export interface TeaEntry {
  id: string;
  /** Which friend submitted this score. */
  friendName: string;
  name: string;
  type: TeaType;
  brand: string;
  notes: string;
  aroma: number;
  taste: number;
  /** Body, texture, smoothness in the mouth. */
  mouthfeel: number;
  finish: number;
  /** Natural sweetness / pleasantness vs harsh or flat. */
  sweetness: number;
  overall: number;
  createdAt: string;
}

export const TEA_TYPES: { value: TeaType; label: string }[] = [
  { value: "green", label: "Green" },
  { value: "black", label: "Black" },
  { value: "oolong", label: "Oolong" },
  { value: "white", label: "White" },
  { value: "herbal", label: "Herbal" },
  { value: "pu-erh", label: "Pu-erh" },
  { value: "other", label: "Other" },
];
