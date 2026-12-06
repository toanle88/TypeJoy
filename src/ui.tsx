import { rewardById } from "./rewards";
import React, { useEffect, useRef } from "react";
import {
  X,
  Star,
  Flame,
  BookOpen,
  Keyboard,
  Gamepad2,
  Headphones,
  Feather,
  Quote,
  Sprout,
  Cat,
  Dog,
} from "lucide-react";
import type { Profile } from "./model";

export const kindIcon = {
  keys: Keyboard,
  word: BookOpen,
  sentence: BookOpen,
  poem: Feather,
  prose: BookOpen,
  story: BookOpen,
  proverb: Quote,
  dictation: Headphones,
};
export function StarIcon({ size = 20 }: { size?: number }) {
  return <Star size={size} fill="#ffce54" stroke="#dfa22e" strokeWidth={1.7} />;
}
export function FireIcon({ size = 20 }: { size?: number }) {
  return (
    <Flame size={size} fill="#ffb372" stroke="#e78249" strokeWidth={1.8} />
  );
}
export function Pet({
  profile,
  size = 36,
}: {
  profile?: Profile;
  size?: number;
}) {
  return (
    <span
      className={"pet pet-" + (profile?.pet || "rabbit")}
      style={{ width: size, height: size }}
    >
      {profile?.pet === "cat" ? (
        <Cat size={size * 0.7} />
      ) : profile?.pet === "dog" ? (
        <Dog size={size * 0.7} />
      ) : profile?.pet && profile.pet !== "rabbit" && rewardById(profile.pet) ? (
        <span role="img" aria-label={rewardById(profile.pet)?.name} style={{fontSize: size * 0.69}}>{rewardById(profile.pet)?.icon}</span>
      ) : (
        <img src="/art/mascot.webp" alt="Thỏ Bông" />
      )}
      {profile?.outfit && (
        <i className="pet-pin">{rewardById(profile.outfit)?.icon}</i>
      )}
    </span>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key === "Tab") {
        const els = box.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled),input,textarea,select,a[href],[tabindex="0"]',
        );
        if (!els?.length) return;
        const first = els[0],
          last = els[els.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === box.current)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = original;
      document.removeEventListener("keydown", key);
      before?.focus();
    };
  }, []);
  return (
    <div
      className="scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="modal"
      >
        <div className="flex items-center justify-between gap-3">
          <h2>{title}</h2>
          <button className="circle" onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
export const explorations = [
  {
    title: "Làm quen bàn phím",
    description: "Khám phá từng phím với mười ngón tay.",
    image: "keyboard",
    tone: "lilac",
    icon: Keyboard,
    path: "learn/keys",
  },
  {
    title: "Gõ tiếng Việt",
    description: "Ghép chữ, thêm dấu, gõ từ tiếng Việt.",
    image: "vietnamese",
    tag: "Tiếng Việt",
    tone: "blue",
    icon: BookOpen,
    path: "learn/vietnamese",
  },
  {
    title: "Thơ & văn hay",
    description: "Gõ từng dòng hay, yêu thêm tiếng Việt.",
    image: "poetry",
    tag: "Văn học",
    tone: "peach",
    icon: Feather,
    path: "library/reading",
  },
  {
    title: "Trò chơi luyện gõ",
    description: "Vừa chơi vừa học cùng những phím chữ.",
    image: "games",
    tag: "Trò chơi",
    tone: "green",
    icon: Gamepad2,
    path: "games",
  },
  {
    title: "Nghe và gõ",
    description: "Lắng nghe lời đọc và tập gõ chính tả.",
    image: "vietnamese",
    tag: "Luyện nghe",
    tone: "blue",
    icon: Headphones,
    path: "learn/dictation",
  },
  {
    title: "Lời hay ý đẹp",
    description: "Khám phá bài học trong mỗi câu tục ngữ.",
    image: "reading",
    tag: "Lời hay",
    tone: "peach",
    icon: Sprout,
    path: "library/proverb",
  },
];
