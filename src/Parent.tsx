import { useState } from "react";
import {
  BarChart3,
  BookPlus,
  Clock3,
  Pencil,
  Play,
  Plus,
  Save,
  Target,
  Trash2,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { dayKey, go, kindNames, updateProfile, type Profile } from "./model";
import type { Kind, Lesson } from "./content";
import { Modal, Pet } from "./ui";

const durations = (s: number) =>
  s < 60
    ? s + " giây"
    : Math.floor(s / 60) + " phút" + (s % 60 ? " " + (s % 60) + " giây" : "");
export default function Parent({
  p,
  onProfiles,
}: {
  p: Profile;
  onProfiles: () => void;
}) {
  const [days, setDays] = useState(7),
    [metric, setMetric] = useState("minutes"),
    [draft, setDraft] = useState<Lesson | null>(null),
    [remove, setRemove] = useState(""),
    [goal, setGoal] = useState(String(p.goal)),
    [saved, setSaved] = useState(""),
    [expanded, setExpanded] = useState(false);
  const byDay = Array.from({ length: days }, (_, i) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - days + 1 + i);
    const day = dayKey(dt),
      results = p.history.filter((h) => h.day === day),
      n = results.length;
    return {
      day,
      label: dt.getDate() + "/" + (dt.getMonth() + 1),
      time: p.activity[day] || 0,
      n,
      speed: n ? Math.round(results.reduce((a, h) => a + h.wpm, 0) / n) : 0,
      accuracy: n
        ? Math.round(results.reduce((a, h) => a + h.accuracy, 0) / n)
        : 0,
    };
  });
  const unit =
    metric === "minutes" ? "phút" : metric === "speed" ? "từ/phút" : "%";
  const series = byDay.map((d) =>
    metric === "minutes"
      ? Math.round(d.time / 6) / 10
      : metric === "speed"
        ? d.speed
        : d.accuracy,
  );
  const max = Math.max(metric === "accuracy" ? 100 : 1, ...series);
  const total = byDay.reduce((a, d) => a + d.time, 0);
  const records = p.history.filter((h) => h.day >= byDay[0].day);
  const errors = (key: "mistakes" | "words") => {
    const m: Record<string, number> = {};
    records.forEach((r) =>
      Object.entries(r[key]).forEach(([k, n]) => (m[k] = (m[k] || 0) + n)),
    );
    return Object.entries(m)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  };
  function newLesson() {
    setDraft({
      id: "custom-" + crypto.randomUUID(),
      kind: "poem",
      title: "",
      text: "",
      level: 5,
      ageMin: 5,
      ageMax: 12,
      topic: "Bài tự tạo",
      source: "Nội dung do phụ huynh bổ sung.",
    });
  }
  function saveLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || !draft.title.trim() || !draft.text.trim()) return;
    const l = {
      ...draft,
      title: draft.title.trim(),
      text: draft.text.normalize("NFC").trim(),
      source: draft.source.trim() || "Nội dung do phụ huynh bổ sung.",
    };
    updateProfile(p.id, (x) => ({
      ...x,
      custom: [l, ...x.custom.filter((v) => v.id !== l.id)],
      draft: x.draft?.lessonId === l.id ? undefined : x.draft,
    }));
    setDraft(null);
    setSaved("Đã lưu bài luyện.");
  }
  return (
    <div>
      <div className="page-heading">
        <span className="eyebrow">Đồng hành cùng con</span>
        <h1>Góc phụ huynh</h1>
        <p>
          Theo dõi thói quen luyện tập và chuẩn bị những bài đọc riêng cho bé.
        </p>
      </div>
      <div className="parent-profile panel">
        <Pet profile={p} size={48} />
        <div className="grow">
          <h3>{p.name}</h3>
          <p>{p.age} tuổi · Hồ sơ trên thiết bị này</p>
        </div>
        <button className="button outline" onClick={onProfiles}>
          <UsersRound size={17} /> Quản lý hồ sơ
        </button>
      </div>
      <div className="section-heading">
        <h2>
          <BarChart3 size={23} /> Tiến bộ của bé
        </h2>
        <div className="segmented">
          {[7, 30].map((d) => (
            <button
              key={d}
              className={days === d ? "active" : ""}
              onClick={() => setDays(d)}
            >
              {d === 7 ? "7 ngày" : "30 ngày"}
            </button>
          ))}
        </div>
      </div>
      <div className="parent-stats">
        <div className="panel">
          <Clock3 />
          <strong>{durations(total)}</strong>
          <small>Thời gian học</small>
        </div>
        <div className="panel">
          <TrendingUp />
          <strong>
            {records.length
              ? Math.round(
                  records.reduce((a, r) => a + r.wpm, 0) / records.length,
                )
              : 0}{" "}
            từ/phút
          </strong>
          <small>Tốc độ trung bình</small>
        </div>
        <div className="panel">
          <Target />
          <strong>
            {records.length
              ? Math.round(
                  records.reduce((a, r) => a + r.accuracy, 0) / records.length,
                ) + "%"
              : "—"}
          </strong>
          <small>Độ chính xác trung bình</small>
        </div>
      </div>
      <div className="panel chart-panel">
        <div className="between">
          <h3>Biểu đồ luyện tập</h3>
          <select
            aria-label="Chỉ số biểu đồ"
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
          >
            <option value="minutes">Thời gian (phút)</option>
            <option value="speed">Tốc độ (từ/phút)</option>
            <option value="accuracy">Độ chính xác (%)</option>
          </select>
        </div>
        <div
          className="chart"
          role="img"
          aria-label={"Biểu đồ " + unit + " trong " + days + " ngày"}
        >
          {byDay.map((d, i) => (
            <div
              className="bar-col"
              key={d.day}
              title={d.label + " · " + series[i] + " " + unit}
            >
              <i style={{ height: (series[i] / max) * 82 + "%" }} />
              <small>
                {days === 7 || i % 5 === 0 || i === 29 ? d.label : ""}
              </small>
            </div>
          ))}
        </div>
        <button className="text-btn" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Thu gọn số liệu" : "Xem số liệu từng ngày"}
        </button>
        {expanded && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {["Ngày", "Thời gian", "Bài học", "Từ/phút", "Chính xác"].map(
                    (t) => (
                      <th key={t}>{t}</th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {byDay
                  .slice()
                  .reverse()
                  .map((d) => (
                    <tr key={d.day}>
                      <td>{d.label}</td>
                      <td>{durations(d.time)}</td>
                      <td>{d.n}</td>
                      <td>{d.n ? d.speed : "—"}</td>
                      <td>{d.n ? d.accuracy + "%" : "—"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="parent-pair">
        {(["mistakes", "words"] as const).map((key, i) => (
          <div key={key} className="panel padded">
            <h3>{i ? "Từ cần luyện thêm" : "Ký tự cần luyện thêm"}</h3>
            <div className="error-chips">
              {errors(key).length ? (
                errors(key).map(([k, n]) => (
                  <span className="chip peach" key={k}>
                    {k === " " ? "Phím cách" : k} · {n} lần
                  </span>
                ))
              ) : (
                <p className="muted">
                  Chưa ghi nhận lỗi trong khoảng thời gian này.
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
      <form
        className="panel goal-form"
        onSubmit={(e) => {
          e.preventDefault();
          updateProfile(p.id, (x) => ({ ...x, goal: +goal }));
          setSaved("Đã lưu mục tiêu mỗi ngày.");
        }}
      >
        <div className="grow">
          <h3>Mục tiêu mỗi ngày</h3>
          <p>
            Hôm nay bé đã luyện {durations(p.activity[dayKey()] || 0)} /{" "}
            {p.goal} phút.
          </p>
        </div>
        <label>
          <input
            aria-label="Mục tiêu luyện tập mỗi ngày"
            type="number"
            min="1"
            max="120"
            required
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />{" "}
          phút
        </label>
        <button className="button soft">Lưu mục tiêu</button>
      </form>
      <div className="section-heading">
        <h2>
          <BookPlus size={22} /> Bài luyện tự tạo
        </h2>
        <button className="button primary" onClick={newLesson}>
          <Plus size={16} /> Thêm bài
        </button>
      </div>
      {saved && (
        <p className="notice" role="status">
          {saved}
        </p>
      )}
      <div className="panel custom-list">
        {p.custom.length ? (
          p.custom.map((l) => (
            <div key={l.id}>
              <div className="grow">
                <strong>{l.title}</strong>
                <p>
                  {kindNames[l.kind]} · {l.text.length} ký tự
                </p>
              </div>
              <button
                className="circle"
                onClick={() => go("practice/" + l.id)}
                aria-label={"Luyện " + l.title}
              >
                <Play size={16} />
              </button>
              <button
                className="circle"
                onClick={() => setDraft(l)}
                aria-label={"Sửa " + l.title}
              >
                <Pencil size={16} />
              </button>
              <button
                className="circle"
                onClick={() => setRemove(l.id)}
                aria-label={"Xóa " + l.title}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        ) : (
          <p>Thêm một bài thơ, đoạn văn hoặc bài chính tả mà bé yêu thích.</p>
        )}
      </div>
      {draft && (
        <Modal
          title={
            p.custom.some((l) => l.id === draft.id)
              ? "Chỉnh sửa bài luyện"
              : "Thêm bài luyện"
          }
          onClose={() => setDraft(null)}
        >
          <form className="form-stack" onSubmit={saveLesson}>
            <label>
              Tên bài
              <input
                required
                maxLength={90}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>
            <div className="form-row">
              <label>
                Thể loại
                <select
                  value={draft.kind}
                  onChange={(e) => {
                    const k = e.target.value as Kind;
                    setDraft({
                      ...draft,
                      kind: k,
                      level:
                        k === "poem"
                          ? 5
                          : k === "dictation"
                            ? 8
                            : k === "story"
                              ? 7
                              : 6,
                    });
                  }}
                >
                  {(["poem", "prose", "story", "dictation"] as Kind[]).map(
                    (k) => (
                      <option value={k} key={k}>
                        {kindNames[k]}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <label>
                Cấp độ
                <select
                  value={draft.level}
                  onChange={(e) =>
                    setDraft({ ...draft, level: +e.target.value })
                  }
                >
                  {Array.from({ length: 8 }, (_, i) => (
                    <option key={i} value={i + 1}>
                      Cấp {i + 1}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Nội dung
              <textarea
                rows={5}
                maxLength={10000}
                required
                value={draft.text}
                onChange={(e) => setDraft({ ...draft, text: e.target.value })}
              />
            </label>
            <label>
              Tác giả và nguồn
              <input
                value={draft.source}
                onChange={(e) => setDraft({ ...draft, source: e.target.value })}
              />
            </label>
            <label>
              Ý nghĩa của bài (tùy chọn)
              <input
                value={draft.meaning || ""}
                onChange={(e) =>
                  setDraft({ ...draft, meaning: e.target.value })
                }
              />
            </label>
            <button className="button primary">
              <Save size={17} /> Lưu bài luyện
            </button>
          </form>
        </Modal>
      )}
      {remove && (
        <Modal title="Xóa bài luyện này?" onClose={() => setRemove("")}>
          <p className="modal-copy">
            “{p.custom.find((l) => l.id === remove)?.title}” sẽ được xóa khỏi
            danh sách bài tự tạo của {p.name}.
          </p>
          <div className="action-row">
            <button className="button outline" onClick={() => setRemove("")}>
              Giữ lại
            </button>
            <button
              className="button danger"
              onClick={() => {
                updateProfile(p.id, (x) => ({
                  ...x,
                  custom: x.custom.filter((l) => l.id !== remove),
                  draft: x.draft?.lessonId === remove ? undefined : x.draft,
                }));
                setRemove("");
              }}
            >
              Xóa bài
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
