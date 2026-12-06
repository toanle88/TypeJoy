import { useMemo, useState } from "react";
import { Play, Search, SlidersHorizontal, X } from "lucide-react";
import { type Kind } from "./content";
import {
  allLessons,
  fold,
  go,
  kindNames,
  levelNames,
  suggested,
  type Profile,
} from "./model";
import { kindIcon } from "./ui";
const groups: Record<string, Kind[]> = {
  all: [],
  keys: ["keys"],
  vietnamese: ["word", "sentence"],
  reading: ["poem", "prose", "story", "proverb"],
  dictation: ["dictation"],
  proverb: ["proverb"],
};
export default function Catalog({
  p,
  mode,
  group,
}: {
  p: Profile;
  mode: "learn" | "library";
  group: string;
}) {
  const [type, setType] = useState<string>("all"),
    [search, setSearch] = useState(""),
    [age, setAge] = useState(""),
    [level, setLevel] = useState(""),
    [topic, setTopic] = useState(""),
    [length, setLength] = useState(""),
    [limit, setLimit] = useState(18),
    [filter, setFilter] = useState(false);
  const library = mode === "library";
  const rec = suggested(p);
  const collection = useMemo(() => allLessons(p), [p.custom]);
  const pool = collection.filter(
    (l) => !groups[group]?.length || groups[group].includes(l.kind),
  );
  const types = Object.keys(kindNames).filter((k) =>
    pool.some((l) => l.kind === k),
  );
  const display = pool.filter(
    (l) =>
      (type === "all" || l.kind === type) &&
      (!age || (+age >= l.ageMin && +age <= l.ageMax)) &&
      (!level || l.level === +level) &&
      (!topic || l.topic === topic) &&
      (!length ||
        (length === "short"
          ? l.text.length <= 50
          : length === "mid"
            ? l.text.length > 50 && l.text.length <= 160
            : l.text.length > 160)) &&
      fold((l.title + " " + l.text + " " + l.topic).toLowerCase()).includes(
        fold(search.toLowerCase().trim()),
      ),
  );
  const hasFilters =
    age || level || topic || length || search || type !== "all";
  const reset = () => {
    setType("all");
    setSearch("");
    setAge("");
    setLevel("");
    setTopic("");
    setLength("");
    setLimit(18);
  };
  const title =
    (
      {
        keys: "Làm quen bàn phím",
        vietnamese: "Luyện gõ tiếng Việt",
        reading: "Thơ & văn hay",
        dictation: "Gõ theo lời đọc",
        proverb: "Lời hay ý đẹp",
      } as Record<string, string>
    )[group] || (library ? "Thư viện của bé" : "Luyện gõ");
  return (
    <div>
      <div className="page-heading">
        <span className="eyebrow">
          {library ? "Góc đọc của bé" : "Học cùng Thỏ Bông"}
        </span>
        <h1>{title}</h1>
        <p>
          {library
            ? "Chọn một bài đọc con yêu thích, rồi khám phá từng con chữ."
            : "Chọn bài vừa sức để luyện đôi tay gõ phím thật khéo."}
        </p>
      </div>
      {!library && group === "all" && (
        <div className="suggestion">
          <img src="/art/keyboard.webp" alt="" />
          <div>
            <div className="eyebrow">Gợi ý cho bé {p.age} tuổi</div>
            <h3>{rec.title}</h3>
            <p>
              Cấp {rec.level} · {levelNames[rec.level - 1]}
            </p>
          </div>
          <button
            className="button primary"
            onClick={() => go("practice/" + rec.id)}
          >
            <Play size={16} fill="currentColor" /> Luyện ngay
          </button>
        </div>
      )}
      <section className="panel filter-panel">
        <div className="search-row">
          <label className="search-box">
            <Search size={20} />
            <input
              aria-label="Tìm bài luyện"
              placeholder="Tìm tên bài, chủ đề hoặc từ khóa…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setLimit(18);
              }}
            />
            {search && (
              <button aria-label="Xóa từ khóa" onClick={() => setSearch("")}>
                <X size={16} />
              </button>
            )}
          </label>
          <button
            className={"button " + (filter ? "soft" : "outline")}
            onClick={() => setFilter(!filter)}
            aria-expanded={filter}
          >
            <SlidersHorizontal size={17} /> Bộ lọc
          </button>
        </div>
        <div className="tab-strip">
          <button
            className={type === "all" ? "active" : ""}
            onClick={() => {
              setType("all");
              setLimit(18);
            }}
          >
            Tất cả
          </button>
          {types.map((k) => (
            <button
              key={k}
              className={type === k ? "active" : ""}
              onClick={() => {
                setType(k);
                setLimit(18);
              }}
            >
              {kindNames[k as Kind]}
            </button>
          ))}
        </div>
        {filter && (
          <div className="filters">
            {[
              [
                "Độ tuổi",
                age,
                setAge,
                Array.from({ length: 8 }, (_, i) => [
                  String(i + 5),
                  i + 5 + " tuổi",
                ]),
              ],
              [
                "Cấp độ",
                level,
                setLevel,
                levelNames.map((n, i) => [
                  String(i + 1),
                  "Cấp " + (i + 1) + " · " + n,
                ]),
              ],
              [
                "Chủ đề",
                topic,
                setTopic,
                [...new Set(pool.map((l) => l.topic))]
                  .sort()
                  .map((t) => [t, t]),
              ],
              [
                "Độ dài",
                length,
                setLength,
                [
                  ["short", "Đến 50 ký tự"],
                  ["mid", "51–160 ký tự"],
                  ["long", "Trên 160 ký tự"],
                ],
              ],
            ].map(([label, val, set, opts]) => (
              <label key={label as string}>
                {label as string}
                <select
                  value={val as string}
                  onChange={(e) => {
                    (set as (v: string) => void)(e.target.value);
                    setLimit(18);
                  }}
                >
                  <option value="">Tất cả</option>
                  {(opts as string[][]).map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}
      </section>
      <div className="between list-count">
        <strong>{display.length} bài luyện</strong>
        {hasFilters && (
          <button className="text-btn" onClick={reset}>
            Xóa bộ lọc
          </button>
        )}
      </div>
      <div className="lesson-grid">
        {display.slice(0, limit).map((l) => {
          const Icon = kindIcon[l.kind];
          return (
            <button
              className="lesson-card panel"
              key={l.id}
              onClick={() => go("practice/" + l.id)}
            >
              <div className="between">
                <span className={"lesson-icon " + l.kind}>
                  <Icon size={22} />
                </span>
                <span className="muted">Cấp {l.level}</span>
              </div>
              <h3>{l.title}</h3>
              <p>{l.text}</p>
              <div className="lesson-foot">
                <span>{l.topic}</span>
                <span>
                  {l.ageMin}–{l.ageMax} tuổi
                </span>
              </div>
            </button>
          );
        })}
      </div>
      {!display.length && (
        <div className="empty panel">
          <Search />
          <h3>Chưa tìm thấy bài phù hợp</h3>
          <p>Thử một từ khóa khác hoặc xóa bộ lọc nhé.</p>
          <button className="button soft" onClick={reset}>
            Xóa bộ lọc
          </button>
        </div>
      )}
      {display.length > limit && (
        <button
          className="button outline load-more"
          onClick={() => setLimit(limit + 24)}
        >
          Xem thêm bài luyện
        </button>
      )}
    </div>
  );
}
