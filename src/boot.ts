const startup = document.getElementById("startup");

function showStartupError(error: unknown) {
  console.error("Bé Vui Gõ Chữ startup failed", error);
  if (!startup) return;
  startup.hidden = false;
  startup.querySelector("span")!.textContent = "Bé Vui Gõ Chữ chưa tải xong. Bé thử tải lại trang nhé.";
  startup.querySelector("button")!.hidden = false;
}

startup?.querySelector("button")?.addEventListener("click", () => location.reload());
import("./main").then(() => {
  if (startup) startup.hidden = true;
}).catch(showStartupError);

window.addEventListener("error", event => {
  if (!document.getElementById("root")?.hasChildNodes()) showStartupError(event.error || event.message);
});
