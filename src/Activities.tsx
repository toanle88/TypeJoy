import { items, superRewards, type Reward } from "./rewards";
import { useState } from "react";
import { Award, BookOpen, Gift, Medal, Play, Trophy } from "lucide-react";
import { games } from "./gameData";
import { chime, earnedBadges, go, updateProfile, type Profile } from "./model";
import { StarIcon } from "./ui";

export function Games() {
  return (
    <div>
      <div className="page-heading">
        <span className="eyebrow">Chơi cùng Thỏ Bông</span>
        <h1>Trò chơi luyện gõ</h1>
        <p>
          Gõ từng chữ, khám phá từng trò chơi. Bé cứ chơi theo nhịp của mình
          nhé!
        </p>
      </div>
      <div className="games-grid">
        {games.map((g) => (
          <button
            className="game-card panel"
            key={g.id}
            onClick={() => go("practice/game-" + g.id)}
          >
            <div className={"game-cover cover-" + g.id}>
              <span className="game-orbit">✦</span>
              <b>{g.icon}</b>
              <i>✧</i>
            </div>
            <div className="game-info">
              <span className="eyebrow">{g.scene}</span>
              <h3>{g.title}</h3>
              <p>{g.help}</p>
              <span className="chip green">
                <Play size={13} fill="currentColor" /> Chơi ngay
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
export function Rewards({ p, sound }: { p: Profile; sound: boolean }) {
  const [tab, setTab] = useState("all");
  const [msg, setMsg] = useState("");
  const [availability, setAvailability] = useState("all");
  const [showAllSuper, setShowAllSuper] = useState(false);
  const [limit, setLimit] = useState(16);
  const shop = items.filter(item => !item.milestone);
  const filtered = shop.filter(item =>
    (tab === "all" || item.group === tab) &&
    (availability === "all" || (availability === "owned"
      ? p.owned.includes(item.id)
      : !p.owned.includes(item.id) && item.cost <= p.stars))
  );
  const upcoming = superRewards.filter(item => !p.owned.includes(item.id));
  const featured = upcoming.length ? upcoming : superRewards;
  const visibleSuper = showAllSuper ? superRewards : featured.slice(0, 3);
  const earned = earnedBadges(p.history);
  const badges = [
    {
      title: "Phím gõ đầu tiên",
      done: earned.includes("Phím gõ đầu tiên"),
      desc: "Hoàn thành 1 bài luyện",
      Icon: Medal,
    },
    {
      title: "Bạn của trang sách",
      done: earned.includes("Bạn của trang sách"),
      desc: "Hoàn thành 1 bài thơ hoặc văn",
      Icon: BookOpen,
    },
    {
      title: "Chăm chỉ mỗi ngày",
      done: earned.includes("Chăm chỉ mỗi ngày"),
      desc: "Luyện tập 3 ngày liên tiếp",
      Icon: Trophy,
    },
    {
      title: "Đôi tay khéo léo",
      done: earned.includes("Đôi tay khéo léo"),
      desc: "Hoàn thành 10 bài luyện",
      Icon: Award,
    },
  ];
  function redeem(item: Reward) {
    if (item.milestone && p.history.length < item.milestone) return;
    if (!p.owned.includes(item.id) && p.stars < item.cost) {
      setMsg(
        "Bé cần thêm " +
          (item.cost - p.stars) +
          " sao để mở khóa " +
          item.name +
          ".",
      );
      return;
    }
    updateProfile(p.id, (x) => {
      if (item.milestone && x.history.length < item.milestone) return x;
      const owned = x.owned.includes(item.id);
      if (!owned && x.stars < item.cost) return x;
      return {
        ...x,
        stars: x.stars - (owned ? 0 : item.cost),
        owned: owned ? x.owned : [...x.owned, item.id],
        [item.group]:
          item.group !== "pet" && x[item.group] === item.id ? "" : item.id,
      };
    });
    chime(sound);
    setMsg(
      p[item.group] === item.id && item.group !== "pet"
        ? "Đã cất " + item.name + "."
        : "Bé đang sử dụng " + item.name + ".",
    );
  }
  return (
    <div>
      <div className="page-heading">
        <span className="eyebrow">Bộ sưu tập của bé</span>
        <h1>Phần thưởng</h1>
        <p>
          Dùng những ngôi sao bé đã kiếm được để chọn bạn đồng hành và vật phẩm
          yêu thích.
        </p>
      </div>
      <div className="wallet">
        <span>
          <StarIcon size={34} />
          <b>{p.stars}</b> ngôi sao
        </span>
        <span>Hoàn thành mỗi bài luyện nhận 10 sao.</span>
      </div>
      <button className="button outline" onClick={() => go("aquarium")}>🐠 Ghé bể cá của bé</button>
      <section className="super-shelf">
        <h2><Trophy size={24} /> Siêu phần thưởng ({superRewards.length})</h2>
        <p>Mỗi bài bé hoàn thành đều được tính. Đạt mốc là bé được nhận quà miễn phí!</p>
        <div className="super-grid">
          {visibleSuper.map(item => {
            const target = item.milestone!;
            const count = Math.min(target, p.history.length);
            const owned = p.owned.includes(item.id);
            const using = p[item.group] === item.id;
            return <article className={"super-card super-" + item.id} key={item.id}>
              <div className="super-art" aria-hidden="true"><span>✧</span>{item.icon}<span>✦</span></div>
              <h3>{item.name}</h3>
              <small>{item.group === "pet" ? "Bạn đồng hành" : item.group === "outfit" ? "Phụ kiện cho thú cưng" : "Trang trí góc của bé"}</small>
              <progress value={count} max={target} aria-label={"Tiến độ nhận " + item.name} />
              <b>{count}/{target} bài luyện</b>
              <button className="button outline" disabled={count < target || (using && item.group === "pet")} onClick={() => redeem(item)}>
                {count < target ? "Còn " + (target - count) + " bài nữa" : using ? item.group === "pet" ? "Đang đồng hành" : "Cất vật phẩm" : owned ? "Sử dụng" : "Nhận siêu thưởng"}
              </button>
            </article>;
          })}
        </div>
        <button className="button outline reward-more" aria-expanded={showAllSuper} onClick={() => setShowAllSuper(!showAllSuper)}>
          {showAllSuper ? "Thu gọn" : "Xem tất cả " + superRewards.length + " siêu phần thưởng"}
        </button>
      </section>
      <section className="panel badge-panel">
        <h2>
          <Trophy size={22} /> Huy hiệu của bé
        </h2>
        <div className="badges">
          {badges.map((b) => (
            <div className={b.done ? "earned" : ""} key={b.title}>
              <b.Icon size={32} />
              <strong>{b.title}</strong>
              <small>{b.desc}</small>
              <span>{b.done ? "Đã đạt" : "Chưa mở khóa"}</span>
            </div>
          ))}
        </div>
      </section>
      <h2 className="subheading">
        <Gift size={23} /> Cửa hàng ngôi sao
      </h2>
      <div className="tab-strip shop-tabs">
        {[
          ["all", "Tất cả"],
          ["pet", "Thú cưng"],
          ["outfit", "Trang phục"],
          ["decor", "Trang trí"],
        ].map(([id, n]) => (
          <button
            key={id}
            className={tab === id ? "active" : ""}
            aria-pressed={tab === id}
            onClick={() => { setTab(id); setLimit(16); }}
          >
            {n} ({id === "all" ? shop.length : shop.filter(item => item.group === id).length})
          </button>
        ))}
      </div>
      <div className="reward-filters">
        <label>Lọc quà <select value={availability} onChange={e => {setAvailability(e.target.value); setLimit(16);}}>
          <option value="all">Tất cả vật phẩm</option>
          <option value="affordable">Đủ sao để đổi</option>
          <option value="owned">Bé đã sở hữu</option>
        </select></label>
        <span role="status">{filtered.length} vật phẩm</span>
      </div>
      {filtered.length === 0 && <p>Chưa có món nào phù hợp. Bé thử chọn bộ lọc khác nhé!</p>}
      {msg && (
        <p role="status" className="notice">
          {msg}
        </p>
      )}
      <div className="shop-grid">
        {filtered.slice(0, limit)
          .map((item) => {
            const own = p.owned.includes(item.id),
              using = p[item.group] === item.id;
            return (
              <div className="shop-card panel" key={item.id}>
                <div className={"shop-art " + item.tone}>{item.icon}</div>
                <h3>{item.name}</h3>
                <span>{own ? "Đã sở hữu" : item.cost + " ngôi sao"}</span>
                <button
                  disabled={using && item.group === "pet"}
                  className={"button " + (using ? "soft" : "outline")}
                  onClick={() => redeem(item)}
                >
                  {using
                    ? item.group === "pet"
                      ? "Đang đồng hành"
                      : "Cất vật phẩm"
                    : own
                      ? "Sử dụng"
                      : "Mở khóa"}
                </button>
              </div>
            );
          })}
      </div>
      {filtered.length > limit && <button className="button outline reward-more" onClick={() => setLimit(limit + 16)}>Xem thêm {Math.min(16, filtered.length - limit)} món</button>}
    </div>
  );
}
