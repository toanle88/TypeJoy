import { superRewards } from "./rewards";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronLeft,
  Clock3,
  Headphones,
  Keyboard as KeyIcon,
  Lightbulb,
  Play,
  Save,
  Target,
  Volume2,
} from "lucide-react";
import type { Lesson } from "./content";
import {
  chime,
  dayKey,
  earnedBadges,
  encouragement,
  fold,
  go,
  kindNames,
  say,
  suggested,
  updateProfile,
  type Draft,
  type Profile,
  type Result,
} from "./model";
import { Pet, StarIcon } from "./ui";
import { games } from "./gameData";
import { gradeInput } from "./typing";

const rows = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
const shifted = '~!@#$%^&*()_+{}|:"<>?';
const plain = "`1234567890-=[]\\;',./";
const groups = [
  "`1qaz",
  "2wsx",
  "3edc",
  "45rtfgvb",
  " ",
  " ",
  "67yuhjnm",
  "8ik,",
  "9ol.",
  "0-=p[]\\;'/",
];
const fingerNames = [
  "út trái",
  "áp út trái",
  "giữa trái",
  "trỏ trái",
  "cái trái",
  "cái phải",
  "trỏ phải",
  "giữa phải",
  "áp út phải",
  "út phải",
];
function KeyboardGuide({ next }: { next: string }) {
  const low = fold(next).toLowerCase();
  const sh = shifted.indexOf(next);
  const key = sh >= 0 ? plain[sh] : low;
  const idx = groups.findIndex((s) => s.includes(key) && key !== "");
  const shift = next !== next.toLowerCase() || sh >= 0;
  return (
    <div className="keyboard-guide">
      <h3>
        <KeyIcon size={20} /> Bàn phím của bé
      </h3>
      <div className="virtual-keys" aria-label="Sơ đồ bàn phím">
        <div className="key-row">
          {Array.from(rows[0]).map((k) => (
            <b key={k} className={k === key ? "lit" : ""}>
              {k}
            </b>
          ))}
          <b className="wide">⌫</b>
        </div>
        {rows.slice(1).map((row, r) => (
          <div className="key-row" key={row}>
            <b
              className={"wide " + (r === 2 && shift && idx >= 5 ? "lit" : "")}
            >
              {["Tab", "Caps", "Shift"][r]}
            </b>
            {Array.from(row).map((k) => (
              <b className={k === key ? "lit" : ""} key={k}>
                {k.toUpperCase()}
              </b>
            ))}
            {r !== 0 && (
              <b
                className={"wide " + (r === 2 && shift && idx < 5 ? "lit" : "")}
              >
                {r === 1 ? "↵" : "Shift"}
              </b>
            )}
          </div>
        ))}
        <div className="key-row">
          <b className={"space " + (key === " " ? "lit" : "")}>Phím cách</b>
        </div>
      </div>
      <div className="fingers">
        <svg
          width="118"
          height="52"
          viewBox="0 0 136 60"
          role="img"
          aria-label={"Minh họa ngón " + (fingerNames[idx] || "tay")}
        >
          <g stroke="#c9c7b8" strokeWidth="1.2">
            {[0, 1].map((side) => (
              <g
                key={side}
                transform={side ? "translate(136 0) scale(-1 1)" : ""}
              >
                <rect
                  x="9"
                  y="29"
                  width="43"
                  height="28"
                  rx="12"
                  fill="#ffe7ce"
                />
                {[
                  [8, 21, 9, 22],
                  [18, 12, 9, 27],
                  [28, 6, 9, 32],
                  [38, 11, 9, 29],
                  [48, 27, 10, 22],
                ].map(([x, y, w, h], i) => (
                  <rect
                    rx="5"
                    key={i}
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    fill={
                      (side ? 9 - i : i) === idx || (key === " " && i === 4)
                        ? "#2ca77f"
                        : "#ffe7ce"
                    }
                    transform={i === 4 ? "rotate(26 53 38)" : ""}
                  />
                ))}
              </g>
            ))}
          </g>
        </svg>
        <span>
          {idx >= 0 ? (
            <>
              <strong>
                Ngón {key === " " ? "cái trái hoặc phải" : fingerNames[idx]}
              </strong>{" "}
              ·{" "}
              {key === " "
                ? "Nhấn phím cách"
                : "Nhấn phím " + key.toUpperCase()}
              {shift ? " cùng Shift" : ""}
            </>
          ) : (
            "Đặt hai ngón trỏ lên phím F và J."
          )}
        </span>
      </div>
    </div>
  );
}
function GameScene({
  id,
  step,
  word,
}: {
  id: string;
  step: number;
  word: string;
}) {
  const g = games.find((x) => x.id === id)!;
  return (
    <div className={"game-scene scene-" + id} aria-label={g.scene}>
      <div className="game-cloud" />
      <div className="game-cloud second" />
      <div className="terrain" />
      {id === "fruit" ? (
        <>
          <div className="fruit-tree">🌳</div>
          <div className="fruit-hanging">
            {g.tokens.map((_, i) => (
              <span key={i} style={{ opacity: i < step ? 0 : 1 }}>
                {["🍎", "🍐", "🍏", "🥭", "🍊"][i]}
              </span>
            ))}
          </div>
          <div className="game-basket">🧺 {step}/5</div>
        </>
      ) : id === "hop" ? (
        <>
          <div className="stones">
            {g.tokens.map((_, i) => (
              <b key={i} />
            ))}
          </div>
          <span className="jump-bunny" style={{ left: 4 + step * 18 + "%" }}>
            🐇
          </span>
        </>
      ) : id === "balloon" ? (
        <div className="balloon-row">
          {g.tokens.map((t, i) => (
            <i
              className={"balloon balloon-" + i + (i < step ? " released" : "")}
              key={t}
            >
              {t}
            </i>
          ))}
        </div>
      ) : id === "garden" ? (
        <div className="garden-row">
          {g.tokens.map((_, i) => (
            <span key={i}>{i < step ? "🌻" : i === step ? "🌱" : "🟤"}</span>
          ))}
        </div>
      ) : (
        <div className="puzzle-image">
          {g.tokens.map((_, i) => (
            <b key={i} style={{ opacity: i < step ? 0 : 1 }}>
              ✦
            </b>
          ))}
        </div>
      )}
      {step < 5 && <span className="word-bubble">{word}</span>}
    </div>
  );
}
function englishKeyHints() {
  return (
    <details className="guide-box">
      <summary>
        <Lightbulb size={18} /> Cách gõ Telex và VNI
      </summary>
      <p>Bật bộ gõ tiếng Việt trên thiết bị, rồi chọn kiểu gõ con quen dùng.</p>
      <table>
        <thead>
          <tr>
            <th>Chữ hoặc dấu</th>
            <th>Telex</th>
            <th>VNI</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["ă, â, ê, ô", "aw, aa, ee, oo", "a8, a6, e6, o6"],
            ["ơ, ư, đ", "ow, uw, dd", "o7, u7, d9"],
            ["Sắc, huyền, hỏi, ngã, nặng", "s, f, r, x, j", "1, 2, 3, 4, 5"],
            ["Ví dụ “mẹ”", "mej", "me5"],
          ].map((row) => (
            <tr key={row[0]}>
              {row.map((cell) => (
                <td key={cell}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
const fresh = (id: string): Draft => ({
  lessonId: id,
  line: 0,
  value: "",
  seconds: 0,
  mistakes: {},
  words: {},
  attempts: 0,
  wrong: 0,
  stamp: dayKey(),
});
export default function Practice({
  lesson,
  profile,
  sound,
}: {
  lesson: Lesson;
  profile: Profile;
  sound: boolean;
}) {
  const lines = lesson.text
    .normalize("NFC")
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const gid = lesson.id.startsWith("game-") ? lesson.id.slice(5) : "";
  const dict = lesson.kind === "dictation";
  const [d, setD] = useState<Draft>(() =>
    profile.draft?.lessonId === lesson.id && profile.draft.line < lines.length
      ? profile.draft
      : fresh(lesson.id),
  );
  const live = useRef(d);
  const completed = useRef(false);
  const dirty = useRef(false);
  const [typing, setTyping] = useState(false);
  const composing = useRef(false);
  const [pre, setPre] = useState("");
  const [show, setShow] = useState(!dict);
  const [rate, setRate] = useState(0.85);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [reflection, setReflection] = useState("");
  const [answer, setAnswer] = useState<number | null>(null);
  const [praise] = useState(() => encouragement[Math.floor(Math.random() * 4)]);
  const input = useRef<HTMLTextAreaElement>(null);
  const activity = useRef(0);
  const touched = useRef(0);
  const line = lines[d.line] || "";
  const ready = d.value.normalize("NFC") === line;
  const value = typing ? pre : d.value;
  const targetChars = useMemo(() => Array.from(line), [line]);
  const typedChars = useMemo(() => Array.from(value), [value]);
  const marks = useMemo(
    () => gradeInput(value, line, !!d.validated && !typing),
    [value, line, d.validated, typing],
  );
  const apply = (next: Draft) => {
    live.current = next;
    dirty.current = true;
    setD(next);
  };
  useEffect(() => {
    const save = () => {
      if (completed.current || !dirty.current) return;
      const current = live.current;
      const seconds = activity.current;
      activity.current = 0;
      dirty.current = false;
      updateProfile(profile.id, (p) => ({
        ...p,
        draft: current,
        activity: {
          ...p.activity,
          [dayKey()]: (p.activity[dayKey()] || 0) + seconds,
        },
      }));
    };
    const tick = setInterval(() => {
      if (
        !completed.current &&
        document.visibilityState === "visible" &&
        touched.current &&
        Date.now() - touched.current < 90000
      ) {
        const next = { ...live.current, seconds: live.current.seconds + 1 };
        live.current = next;
        dirty.current = true;
        activity.current++;
        setD(next);
      }
      save();
    }, 1000);
    dirty.current = true;
    save();
    const visibility = () => {
      if (document.visibilityState === "hidden") {
        save();
        touched.current = 0;
      }
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", save);
    return () => {
      clearInterval(tick);
      save();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", save);
      if ("speechSynthesis" in window) speechSynthesis.cancel();
    };
  }, [profile.id, lesson.id]);
  function record(raw: string, commit = false) {
    if (completed.current) return;
    const value = raw.normalize("NFC"),
      old = live.current;
    if (value === old.value && !commit) return;
    touched.current = Date.now();
    setMessage("");
    const grades = gradeInput(value, line, commit),
      prev = gradeInput(old.value, line, !!old.validated),
      str = Array.from(value),
      before = Array.from(old.value),
      target = Array.from(line);
    const mistakes = { ...old.mistakes },
      words = { ...old.words };
    let added = 0,
      wrong = 0;
    grades.forEach((g, i) => {
      if (g === "pending" || (g === prev[i] && str[i] === before[i])) return;
      added++;
      if (g === "wrong") {
        wrong++;
        const key = target[i] || "Ký tự thừa";
        mistakes[key] = (mistakes[key] || 0) + 1;
        const word =
          (line.slice(0, i).match(/\S*$/)?.[0] || "") +
          (line.slice(i).match(/^\S*/)?.[0] || "");
        if (word) words[word] = (words[word] || 0) + 1;
      }
    });
    apply({
      ...old,
      value,
      validated: commit,
      mistakes,
      words,
      attempts: old.attempts + added,
      wrong: old.wrong + wrong,
    });
  }
  function advance() {
    if (composing.current || completed.current) return;
    const current = live.current;
    if (current.value.normalize("NFC") !== line) {
      record(current.value, true);
      setMessage("Con xem lại các chữ được đánh dấu rồi thử tiếp nhé.");
      input.current?.focus();
      return;
    }
    if (current.line + 1 < lines.length) {
      chime(sound && !!gid);
      apply({
        ...current,
        line: current.line + 1,
        value: "",
        validated: false,
      });
      setMessage("");
      input.current?.focus();
      return;
    }
    completed.current = true;
    const seconds = Math.max(1, current.seconds);
    const count = Array.from(lesson.text).length;
    const day = dayKey();
    const stars = 10 + (profile.history.some((h) => h.day === day) ? 0 : 5);
    const h: Result = {
      id: crypto.randomUUID(),
      lessonId: lesson.id,
      kind: lesson.kind,
      title: lesson.title,
      day,
      seconds,
      wpm: Math.round(count / 5 / (seconds / 60)),
      accuracy: Math.round(
        100 * (1 - current.wrong / Math.max(1, current.attempts)),
      ),
      mistakes: current.mistakes,
      words: current.words,
      count,
      stars,
    };
    const existing = earnedBadges(profile.history);
    setNewBadges(
      earnedBadges([...profile.history, h]).filter(
        (name) => !existing.includes(name),
      ),
    );
    const pending = activity.current;
    updateProfile(profile.id, (p) => ({
      ...p,
      stars: p.stars + stars,
      history: [...p.history, h],
      draft: undefined,
      activity: { ...p.activity, [day]: (p.activity[day] || 0) + pending },
    }));
    setResult(h);
    chime(sound);
  }
  useEffect(() => {
    if (!gid || !ready || typing || result) return;
    const timer = setTimeout(advance, 450);
    return () => clearTimeout(timer);
  }, [gid, ready, typing, d.line, result]);
  function listen(text: string) {
    setMessage("");
    say(text, rate, setMessage);
  }
  if (result)
    return (
      <div className="detail-wrap">
        <div className="panel finish">
          <div className="finish-pet">
            <Pet profile={profile} size={94} />
            <StarIcon size={38} />
          </div>
          <span className="eyebrow">Hoàn thành bài luyện</span>
          <h1>{praise}</h1>
          <p>
            {lesson.title} · <strong>+{result.stars} sao</strong>
          </p>
          {superRewards.filter(item => item.milestone === profile.history.length).map(item => (
            <button key={item.id} className="button soft" onClick={() => go("rewards")}>
              {item.icon} Bé đã mở khóa {item.name}! Nhận siêu thưởng
            </button>
          ))}
          {newBadges.length > 0 && (
            <div className="new-badges">
              {newBadges.map((name) => (
                <span className="chip gold" key={name}>
                  <StarIcon size={16} /> Huy hiệu mới · {name}
                </span>
              ))}
            </div>
          )}
          {gid && <GameScene id={gid} step={5} word="" />}
          <div className="result-metrics">
            {[
              [result.wpm, "từ/phút"],
              [result.accuracy + "%", "chính xác"],
              [result.seconds + " giây", "thời gian"],
              [
                Object.values(result.mistakes).reduce((a, b) => a + b, 0),
                "lỗi đã sửa",
              ],
            ].map(([n, k]) => (
              <div key={k}>
                <b>{n}</b>
                <small>{k}</small>
              </div>
            ))}
          </div>
          {lesson.meaning && (
            <div className="meaning">
              <h3>
                <Lightbulb size={20} /> Ý nghĩa của bài
              </h3>
              <p>{lesson.meaning}</p>
            </div>
          )}
          {lesson.kind === "poem" && (
            <button className="button soft" onClick={() => listen(lesson.text)}>
              <Volume2 size={18} /> Nghe cả bài thơ
            </button>
          )}
          {lesson.question && (
            <div className="meaning">
              <h3>{lesson.question}</h3>
              <div className="answer-list">
                {lesson.answers?.map((a, i) => (
                  <button
                    key={a}
                    className={
                      "answer " +
                      (answer === i
                        ? i === lesson.correct
                          ? "correct"
                          : "retry"
                        : "")
                    }
                    onClick={() => setAnswer(i)}
                  >
                    {a}
                  </button>
                ))}
              </div>
              {answer !== null && (
                <p role="status">
                  {answer === lesson.correct
                    ? "Đúng rồi, con đọc rất tinh mắt!"
                    : "Con nhớ lại bài đọc và thử lần nữa nhé."}
                </p>
              )}
            </div>
          )}
          {!lesson.question && ["prose", "story"].includes(lesson.kind) && (
            <div className="meaning">
              <label className="input-label" htmlFor="reflection">
                Con nhớ chi tiết nào nhất trong bài vừa đọc?
              </label>
              <textarea
                id="reflection"
                className="type-input"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Con có thể kể lại bằng một câu."
              />
            </div>
          )}
          {message && <p role="status">{message}</p>}
          <div className="action-row">
            <button className="button outline" onClick={() => go("home")}>
              Về trang chủ
            </button>
            <button
              className="button primary"
              onClick={() => go("practice/" + suggested(profile).id)}
            >
              <Play size={17} /> Bài tiếp theo
            </button>
          </div>
        </div>
      </div>
    );
  return (
    <div className="detail-wrap">
      <button className="back" onClick={() => go(gid ? "games" : "learn")}>
        <ChevronLeft size={18} /> {gid ? "Trò chơi" : "Các bài luyện"}
      </button>
      <div className="page-heading">
        <span className="eyebrow">
          {gid ? "Trò chơi luyện gõ" : kindNames[lesson.kind]} · Cấp{" "}
          {lesson.level}
        </span>
        <h1>{lesson.title}</h1>
        <p>
          {gid
            ? games.find((g) => g.id === gid)?.help
            : "Bé cứ gõ theo nhịp của mình. Con có thể xóa và sửa bất cứ lúc nào."}
        </p>
      </div>
      {gid && <GameScene id={gid} step={d.line} word={line} />}
      <section className="panel practice-panel">
        <div className="between">
          <span className="chip green">
            <BookOpen size={15} /> {gid ? "Lượt" : "Dòng"} {d.line + 1}/
            {lines.length}
          </span>
          <span className="muted inline">
            <Clock3 size={16} /> Không giới hạn thời gian
          </span>
        </div>
        <div className="progress-track">
          <i
            style={{
              width:
                (100 * (d.line + Math.min(1, d.value.length / line.length))) /
                  lines.length +
                "%",
            }}
          />
        </div>
        {dict && (
          <div className="speech-tools">
            <button className="button primary" onClick={() => listen(line)}>
              <Headphones size={18} /> Nghe lời đọc
            </button>
            <label>
              Tốc độ đọc{" "}
              <select value={rate} onChange={(e) => setRate(+e.target.value)}>
                <option value="0.65">Chậm</option>
                <option value="0.85">Vừa</option>
                <option value="1">Tự nhiên</option>
              </select>
            </label>
            <button className="text-btn" onClick={() => setShow(!show)}>
              {show ? "Ẩn nội dung" : "Xem nội dung"}
            </button>
          </div>
        )}
        {show && (
          <div className="sample" aria-label={"Nội dung mẫu: " + line}>
            {targetChars.map((c, i) => {
              const g = marks[i];
              return (
                <span
                  className={
                    i === typedChars.length
                      ? "next"
                      : g
                        ? typing && g !== "right"
                          ? "pending"
                          : g
                        : ""
                  }
                  key={i}
                >
                  {c}
                </span>
              );
            })}
            {typedChars.slice(targetChars.length).map((c, i) => (
              <span
                key={"extra" + i}
                className={typing ? "pending" : marks[targetChars.length + i]}
              >
                {c}
              </span>
            ))}
          </div>
        )}
        <label className="input-label" htmlFor="typing-input">
          Vùng gõ của bé
        </label>
        <textarea
          ref={input}
          id="typing-input"
          className="type-input"
          placeholder="Bé gõ vào đây nhé…"
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onFocus={() => {
            touched.current = Date.now();
          }}
          onChange={(e) => {
            if (composing.current) setPre(e.target.value);
            else record(e.target.value);
          }}
          onCompositionStart={(e) => {
            composing.current = true;
            setTyping(true);
            setPre(e.currentTarget.value);
          }}
          onCompositionEnd={(e) => {
            composing.current = false;
            setTyping(false);
            record(e.currentTarget.value);
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.nativeEvent.isComposing &&
              !composing.current &&
              e.keyCode !== 229
            ) {
              e.preventDefault();
              advance();
            }
          }}
        />
        <div className="between practice-actions">
          <span className="muted inline">
            <Save size={15} /> Tự động lưu tiến độ
          </span>
          <button
            className={"button " + (ready ? "primary" : "soft")}
            onClick={advance}
          >
            <Check size={18} />
            {d.line === lines.length - 1 ? "Hoàn thành" : "Dòng tiếp theo"}
          </button>
        </div>
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
      </section>
      {lesson.kind === "keys" ? (
        <KeyboardGuide next={line[Array.from(d.value).length] || ""} />
      ) : (
        englishKeyHints()
      )}
      <div className="practice-meta">
        <span>
          <Clock3 size={16} /> {d.seconds} giây
        </span>
        <span>
          <Target size={16} />{" "}
          {d.attempts ? Math.round(100 * (1 - d.wrong / d.attempts)) : 100}%
          chính xác
        </span>
        <span>{lesson.source}</span>
      </div>
    </div>
  );
}
