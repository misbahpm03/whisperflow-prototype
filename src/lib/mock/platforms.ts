// Batch K placeholders (PLT-02, PLT-07, PLT-08, PLT-09): pages that say "Coming soon". Not working features.
export type Platform = { id: "mac" | "windows" | "chrome" | "iphone"; name: string; product: string; summary: string };

export const PLATFORMS: Platform[] = [
  { id: "mac", name: "Mac", product: "Mac helper", summary: "A menu-bar helper: one hotkey anywhere on your Mac, and your words typed into any app." },
  { id: "windows", name: "Windows", product: "Windows helper", summary: "The same helper for Windows, with the hotkey and typing into other apps." },
  { id: "chrome", name: "Chrome", product: "Chrome extension", summary: "Dictate into web text fields without installing the desktop helper." },
  { id: "iphone", name: "iPhone", product: "iPhone keyboard", summary: "A companion keyboard with the same account, dictionary and history." },
];

export const findPlatform = (id: string) => PLATFORMS.find((p) => p.id === id);
