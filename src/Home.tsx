import { useState } from "react";
import {
  BookMarked,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Feather,
  Gift,
  Play,
  Sun,
  Target,
  Trophy,
} from "lucide-react";
import {
  allLessons,
  daily,
  dayKey,
  go,
  streak,
  suggested,
  type Profile,
} from "./model";
import { explorations, FireIcon, StarIcon } from "./ui";
import { gameLesson } from "./gameData";

export default function Home({ p }: { p: Profile }) {
  const [start, setStart] = useState(0);
  const [read, setRead] = useState<"poem" | "prose">("poem");
  const dayLesson = daily(read);
  const rec = suggested(p);
  const resume =
    p.draft &&
    (allLessons(p).find((l) => l.id === p.draft?.lessonId) ||
      gameLesson(p.draft.lessonId.replace("game-", "")));
  const lesson = resume || rec;
  const done = p.history.filter((h) => h.day === dayKey()).length;

  return (
    <div className="dashboard">
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-tag">
            <Sun size={16} fill="#ffcd68" color="#d39929" />
            {resume ? "Tiếp tục bài học" : "Bài học hôm nay"}
          </span>
          <h1>
            Chào{" "}
            {p.name.toLocaleLowerCase("vi").startsWith("bé ")
              ? "bé " + p.name.slice(3)
              : p.name}
            !<br />
            Cùng luyện gõ nào!
          </h1>
          <p>
            {resume
              ? lesson.title
              : rec.id === "keys-1"
                ? "Cùng Thỏ Bông khám phá hàng phím cơ sở."
                : rec.title}
          </p>
          <button
            className="button primary hero-play"
            onClick={() => go("practice/" + lesson.id)}
          >
            <Play size={17} fill="currentColor" />{" "}
            {resume ? "Tiếp tục luyện gõ" : "Bắt đầu luyện gõ"}
          </button>
        </div>
      </section>
      <section className="explore-section">
        <div className="section-heading">
          <h2>
            <span className="head-symbol compass">
              <Compass size={24} />
            </span>
            Khám phá cùng bé
          </h2>
          <div className="carousel-nav">
            <button
              aria-label="Nhóm luyện tập trước"
              className="circle"
              disabled={start === 0}
              onClick={() => setStart(Math.max(0, start - 1))}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              aria-label="Nhóm luyện tập tiếp theo"
              className="circle"
              disabled={start === 2}
              onClick={() => setStart(Math.min(2, start + 1))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div className="exploration-grid">
          {explorations.slice(start, start + 4).map((c, i) => (
            <button
              className={"explore-card " + c.tone}
              key={c.title}
              onClick={() => go(c.path)}
            >
              <div className="card-art">
                <img src={"/art/" + c.image + ".webp"} alt="" />
              </div>
              <div className="card-copy">
                <h3>{c.title}</h3>
                <p>{c.description}</p>
                <span className="card-detail">
                  <c.icon size={14} />
                  {
                    [
                      "Cấp 1",
                      "Cấp 2–4",
                      "Cấp 5–7",
                      "5 trò chơi",
                      "Cấp 8",
                      "30 bài",
                    ][start + i]
                  }
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
      <div className="home-bottom">
        <section className="panel daily-panel">
          <div className="section-heading">
            <h2>
              <span className="head-symbol book">
                <BookOpen size={22} />
              </span>
              Góc đọc mỗi ngày
            </h2>
            <button className="quiet-link" onClick={() => go("library")}>
              Thư viện
            </button>
          </div>
          <div className="reading-tabs">
            <button
              className={read === "poem" ? "selected" : ""}
              onClick={() => setRead("poem")}
            >
              <Feather size={15} /> Bài thơ hôm nay
            </button>
            <button
              className={read === "prose" ? "selected" : ""}
              onClick={() => setRead("prose")}
            >
              <BookOpen size={15} /> Góc văn hay
            </button>
          </div>
          <div className="reading-preview">
            <img
              src="/art/reading.webp"
              alt="Cánh đồng bên dòng sông lúc hoàng hôn"
            />
            <div>
              <h3>{dayLesson.title}</h3>
              <p>
                {read === "poem"
                  ? dayLesson.text.split("\n").slice(0, 2).join("\n")
                  : dayLesson.text}
              </p>
              <button
                className="text-btn"
                onClick={() => go("practice/" + dayLesson.id)}
              >
                <Play size={13} fill="currentColor" />
                {read === "poem" ? "Luyện gõ bài thơ" : "Luyện gõ đoạn văn"}
              </button>
            </div>
          </div>
        </section>
        <section className="panel achievement-panel">
          <div className="section-heading">
            <h2>
              <span className="head-symbol trophy">
                <Trophy size={22} />
              </span>
              Thành tích của bé
            </h2>
          </div>
          <div className="achievements">
            <div className="stat-tile gold">
              <StarIcon size={25} />
              <b>{p.stars}</b>
              <small>Ngôi sao</small>
            </div>
            <div className="stat-tile coral">
              <FireIcon size={25} />
              <b>{streak(p)}</b>
              <small>Ngày liên tiếp</small>
            </div>
            <div className="stat-tile violet">
              <BookMarked size={24} />
              <b>{p.history.length}</b>
              <small>Bài đã học</small>
            </div>
          </div>
          <button className="rewards-link" onClick={() => go("rewards")}>
            <Gift size={16} /> Bộ sưu tập phần thưởng <ChevronRight size={15} />
          </button>
        </section>
      </div>
      <section className="panel daily-goal">
        <div className="goal-icon">
          <Target size={27} />
        </div>
        <div className="grow">
          <h3>Thử thách hôm nay</h3>
          <p>
            {done
              ? "Bé đã hoàn thành thử thách và nhận 5 sao thưởng."
              : "Hoàn thành một bài luyện để nhận thêm 5 ngôi sao."}
          </p>
        </div>
        <span className="chip gold">
          <StarIcon size={16} />
          {done ? "Đã hoàn thành" : "+5 sao"}
        </span>
        <button
          className="button outline"
          onClick={() => go("practice/" + rec.id)}
        >
          {done ? "Luyện thêm" : "Thử sức"}
        </button>
      </section>
    </div>
  );
}
