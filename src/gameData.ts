import type { Lesson } from "./content";
export const games = [
  {
    id: "fruit",
    title: "Thu hoạch trái cây",
    help: "Gõ đúng từ để hái từng quả chín vào giỏ.",
    icon: "🍎",
    scene: "Vườn táo",
    tokens: ["táo", "lê", "ổi", "xoài", "cam"],
  },
  {
    id: "hop",
    title: "Thỏ Bông vượt suối",
    help: "Gõ đúng một từ để giúp Thỏ Bông nhảy qua một tảng đá.",
    icon: "🐇",
    scene: "Bờ suối",
    tokens: ["cỏ", "đá", "suối", "hoa", "bờ"],
  },
  {
    id: "balloon",
    title: "Bóng bay chữ cái",
    help: "Gõ chữ trên bóng để thả bóng lên trời.",
    icon: "🎈",
    scene: "Bầu trời",
    tokens: ["a", "e", "i", "o", "u"],
  },
  {
    id: "garden",
    title: "Khu vườn của bé",
    help: "Gõ từng từ để hạt giống nảy mầm và nở hoa.",
    icon: "🌱",
    scene: "Vườn hoa",
    tokens: ["hạt", "đất", "nước", "nắng", "hoa"],
  },
  {
    id: "puzzle",
    title: "Bức tranh bí mật",
    help: "Gõ đúng từng câu để mở một mảnh tranh.",
    icon: "🧩",
    scene: "Bức tranh",
    tokens: ["Nắng lên.", "Gió hát.", "Hoa nở.", "Chim hót.", "Bé vui."],
  },
];
export const gameLesson = (id: string): Lesson | undefined => {
  const g = games.find((g) => g.id === id);
  return (
    g && {
      id: "game-" + id,
      kind: "word",
      title: g.title,
      text: g.tokens.join("\n"),
      level: id === "balloon" ? 1 : id === "puzzle" ? 4 : 3,
      ageMin: 5,
      ageMax: 12,
      topic: "Trò chơi",
      source: "Sáng tác cho Bé Vui Gõ Chữ",
      meaning: "Con đã hoàn thành trò chơi bằng chính những phím gõ của mình.",
    }
  );
};
