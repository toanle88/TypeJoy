import { Aquarium } from "./Aquarium";
import { rewardById } from "./rewards";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Gamepad2,
  Gift,
  Fish,
  House,
  Keyboard,
  LibraryBig,
  Menu,
  MonitorDown,
  Pencil,
  Plus,
  Sparkles,
  UsersRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import "@fontsource-variable/nunito/wght.css";
import "./style.css";
import Home from "./Home";
import Catalog from "./Catalog";
import Practice from "./Practice";
import Parent from "./Parent";
import { Games, Rewards } from "./Activities";
import {
  allLessons,
  change,
  chime,
  go,
  makeProfile,
  streak,
  updateProfile,
  useData,
  useRoute,
  type Profile,
} from "./model";
import { gameLesson } from "./gameData";
import { FireIcon, Modal, Pet, StarIcon } from "./ui";
const nav = [
  { id: "home", name: "Trang chủ", Icon: House },
  { id: "learn", name: "Luyện gõ", Icon: Keyboard },
  { id: "library", name: "Thư viện", Icon: LibraryBig },
  { id: "games", name: "Trò chơi", Icon: Gamepad2 },
  { id: "aquarium", name: "Bể cá", Icon: Fish },
  { id: "rewards", name: "Phần thưởng", Icon: Gift },
];
type PromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
let promptEvent: PromptEvent | null = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  promptEvent = e as PromptEvent;
  window.dispatchEvent(new Event("install-ready"));
});
function Profiles({ onClose }: { onClose: () => void }) {
  const data = useData();
  const [edit, setEdit] = useState<string | null>(null),
    [name, setName] = useState(""),
    [age, setAge] = useState(7);
  function start(p?: Profile) {
    setEdit(p?.id || "new");
    setName(p?.name || "");
    setAge(p?.age || 7);
  }
  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    if (edit === "new") {
      const p = makeProfile(name.trim(), age);
      change((s) => ({ ...s, active: p.id, profiles: [...s.profiles, p] }));
      go("home");
    } else if (edit)
      updateProfile(edit, (p) => ({ ...p, name: name.trim(), age }));
    setEdit(null);
  }
  return (
    <Modal title="Hồ sơ của bé" onClose={onClose}>
      {edit ? (
        <form className="form-stack" onSubmit={save}>
          <label>
            Biệt danh của bé
            <input
              required
              maxLength={18}
              placeholder="Ví dụ: Bé Mầm"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Tuổi của bé
            <select value={age} onChange={(e) => setAge(+e.target.value)}>
              {Array.from({ length: 8 }, (_, i) => (
                <option key={i} value={i + 5}>
                  {i + 5} tuổi
                </option>
              ))}
            </select>
          </label>
          <div className="action-row">
            <button
              type="button"
              className="button outline"
              onClick={() => setEdit(null)}
            >
              Quay lại
            </button>
            <button className="button primary">Lưu hồ sơ</button>
          </div>
        </form>
      ) : (
        <>
          <p className="modal-copy">
            Mỗi bé có bài học, ngôi sao và tiến độ riêng trên thiết bị này.
          </p>
          <div className="profile-list">
            {data.profiles.map((p) => (
              <div key={p.id} className={p.id === data.active ? "chosen" : ""}>
                <button
                  className="profile-select"
                  onClick={() => {
                    change((s) => ({ ...s, active: p.id }));
                    go("home");
                    onClose();
                  }}
                >
                  <Pet profile={p} size={40} />
                  <span>
                    <b>{p.name}</b>
                    <small>{p.age} tuổi</small>
                  </span>
                  {p.id === data.active && <Check size={18} />}
                </button>
                <button
                  className="circle"
                  aria-label={"Sửa hồ sơ " + p.name}
                  onClick={() => start(p)}
                >
                  <Pencil size={15} />
                </button>
              </div>
            ))}
          </div>
          <button className="button soft w-full" onClick={() => start()}>
            <Plus size={16} /> Thêm hồ sơ bé
          </button>
        </>
      )}
    </Modal>
  );
}
function App() {
  const data = useData(),
    p = data.profiles.find((v) => v.id === data.active)!;
  const route = useRoute(),
    [section, param = "all"] = route.split("/");
  const active =
    section === "practice"
      ? param.startsWith("game-")
        ? "games"
        : "learn"
      : section;
  const [menu, setMenu] = useState(false),
    [modal, setModal] = useState(""),
    [installable, setInstallable] = useState(!!promptEvent),
    [installed, setInstalled] = useState(
      matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true,
    ),
    [installStatus, setInstallStatus] = useState(""),
    [storageMsg, setStorageMsg] = useState("");
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [route, p.id]);
  useEffect(() => {
    const can = () => setInstallable(true),
      done = () => {
        setInstalled(true);
        setInstallStatus("Ứng dụng đã được cài đặt.");
        setInstallable(false);
        promptEvent = null;
      };
    const fail = () =>
      setStorageMsg(
        "Thiết bị chưa lưu được tiến độ. Hãy kiểm tra dung lượng hoặc quyền lưu trữ của trình duyệt.",
      );
    window.addEventListener("install-ready", can);
    window.addEventListener("appinstalled", done);
    window.addEventListener("storage-failed", fail);
    if ("speechSynthesis" in window) speechSynthesis.getVoices();
    return () => {
      window.removeEventListener("install-ready", can);
      window.removeEventListener("appinstalled", done);
      window.removeEventListener("storage-failed", fail);
    };
  }, []);
  const n = nav.find((v) => v.id === active);
  const heading =
    n?.name || (active === "parent" ? "Góc phụ huynh" : "Trang chủ");
  const lesson =
    section === "practice"
      ? allLessons(p).find((l) => l.id === param) ||
        gameLesson(param.replace("game-", ""))
      : undefined;
  async function install() {
    const evt = promptEvent;
    if (!evt) return;
    try {
      await evt.prompt();
      const choice = await evt.userChoice;
      setInstallStatus(
        choice.outcome === "accepted"
          ? "Đã gửi yêu cầu cài đặt."
          : "Bé có thể cài lại bất cứ lúc nào từ trình đơn trình duyệt.",
      );
    } catch {
      setInstallStatus("Hãy dùng trình đơn của trình duyệt để cài ứng dụng.");
    }
    promptEvent = null;
    setInstallable(false);
  }
  useEffect(() => {
    document.title =
      (section === "home" ? "Trang chủ" : lesson?.title || heading) +
      " · Bé Vui Gõ Chữ";
  }, [heading, section, lesson?.title]);
  return (
    <div className="app-shell">
      {menu && (
        <button
          className="menu-shade"
          aria-label="Đóng thanh điều hướng"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={"sidebar " + (menu ? "open" : "")}>
        <button
          className="brand"
          onClick={() => go("home")}
          aria-label="Bé Vui Gõ Chữ, trang chủ"
        >
          <span className="brand-mark">
            <img src="/art/mascot.webp" alt="" />
          </span>
          <span>Bé Vui Gõ Chữ</span>
        </button>
        <nav aria-label="Điều hướng chính">
          {nav.map(({ id, name, Icon }) => (
            <button
              key={id}
              className={"nav-item " + (active === id ? "active" : "")}
              onClick={() => {
                go(id);
                setMenu(false);
              }}
              aria-current={active === id ? "page" : undefined}
            >
              <Icon size={21} strokeWidth={1.9} />
              {name}
            </button>
          ))}
          <div className="nav-divider" />
          <button
            className={"nav-item " + (active === "parent" ? "active" : "")}
            onClick={() => go("parent")}
          >
            <UsersRound size={21} /> Góc phụ huynh
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="companion-note">
            <div className="note-head">
              <Pet profile={p} size={32} />
              <b>
                {rewardById(p.pet)?.name || "Thỏ Bông"}{" "}
                nhắn bé
              </b>
              <Sparkles size={14} />
            </div>
            <p>
              “Chậm mà chắc,
              <br />
              cố lên nhé!”
            </p>
            <span className="note-decoration">
              {rewardById(p.decor)?.icon || "✧"}
            </span>
          </div>
          <button
            className="install-nav"
            onClick={() => {
              setMenu(false);
              setModal("install");
            }}
          >
            <MonitorDown size={19} />
            {installed ? "Ứng dụng đã cài" : "Cài ứng dụng"}
            <ChevronRight size={15} />
          </button>
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <div className="topbar-location">
            <button
              className="mobile-menu circle"
              aria-label="Mở điều hướng"
              onClick={() => setMenu(true)}
            >
              <Menu size={20} />
            </button>
            <span className="desktop-home">
              <House size={17} />
            </span>
            <span className="crumb-space">Không gian của bé</span>
            <ChevronRight size={13} className="crumb-arrow" />
            <strong>{heading}</strong>
          </div>
          <div className="topbar-tools">
            <button
              className="counter stars"
              aria-label={p.stars + " ngôi sao, mở phần thưởng"}
              onClick={() => go("rewards")}
            >
              <StarIcon size={19} />
              {p.stars} <span>sao</span>
            </button>
            <button
              className="counter streak"
              onClick={() => go("parent")}
              aria-label={"Chuỗi " + streak(p) + " ngày luyện tập"}
            >
              <FireIcon size={18} />
              {streak(p)} ngày
            </button>
            <span className="top-divider" />
            <button
              className="circle sound"
              title={data.sound ? "Tắt âm thanh" : "Bật âm thanh"}
              aria-label={data.sound ? "Tắt âm thanh" : "Bật âm thanh"}
              aria-pressed={data.sound}
              onClick={() => {
                change((s) => ({ ...s, sound: !s.sound }));
                chime(!data.sound);
              }}
            >
              {data.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              className="profile-button"
              onClick={() => setModal("profiles")}
              aria-label="Chọn hồ sơ bé"
            >
              <Pet profile={p} size={34} />
              <span>{p.name}</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>
        <main className="content" key={p.id}>
          {storageMsg && (
            <p className="notice" role="alert">
              {storageMsg}
            </p>
          )}
          {section === "practice" && lesson ? (
            <Practice
              key={lesson.id}
              lesson={lesson}
              profile={p}
              sound={data.sound}
            />
          ) : section === "learn" || section === "library" ? (
            <Catalog key={route} mode={section} group={param} p={p} />
          ) : section === "games" ? (
            <Games />
          ) : section === "aquarium" ? (
            <Aquarium key={p.id} p={p} />
          ) : section === "rewards" ? (
            <Rewards p={p} sound={data.sound} />
          ) : section === "parent" ? (
            <Parent p={p} onProfiles={() => setModal("profiles")} />
          ) : (
            <Home p={p} />
          )}
        </main>
      </div>
      {modal === "profiles" && <Profiles onClose={() => setModal("")} />}
      {modal === "install" && (
        <Modal title="Cài Bé Vui Gõ Chữ" onClose={() => setModal("")}>
          <div className="install-card">
            <img src="/icon-192.png" alt="Biểu tượng ứng dụng" />
            <div>
              <h3>Bé Vui Gõ Chữ</h3>
              <p>Luyện tập ngay từ màn hình chính.</p>
            </div>
          </div>
          {installed ? (
            <p className="notice">
              <Check size={16} /> Ứng dụng đang chạy ở chế độ đã cài.
            </p>
          ) : (
            <>
              <p className="modal-copy">
                Mở website một lần khi có mạng để tải bài học và hình ảnh về
                máy. Bé có thể luyện gõ ngoại tuyến sau khi tải xong.
              </p>
              {installable ? (
                <button className="button primary" onClick={install}>
                  <Download size={17} /> Cài ứng dụng
                </button>
              ) : (
                <div className="install-help">
                  <h3>Cách thêm vào màn hình chính</h3>
                  <p>
                    <b>iPad hoặc iPhone</b> · Trong Safari, mở Chia sẻ và chọn
                    “Thêm vào Màn hình chính”.
                  </p>
                  <p>
                    <b>Máy tính hoặc Android</b> · Mở trang trong Chrome hoặc
                    Edge, chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”
                    trong trình đơn trình duyệt.
                  </p>
                </div>
              )}
            </>
          )}
          {installStatus && (
            <p className="notice" role="status">
              {installStatus}
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (document.readyState === "complete") void register();
  else window.addEventListener("load", register, { once: true });
}
