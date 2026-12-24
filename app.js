const ranking = document.getElementById("ranking");
const empty = document.getElementById("empty");
const updated = document.getElementById("updated");
const format = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
const dateFormat = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "short", timeStyle: "short", timeZone: "Europe/Madrid"
});
async function refresh() {
  try {
    const dataUrl = "https://raw.githubusercontent.com/ladi69/Chatstats-pedriixbs/ranking-data/ranking.json";
    let response;
    let fallback = false;
    try {
      response = await fetch(dataUrl + "?t=" + Date.now(), { cache: "no-store" });
      if (!response.ok) throw new Error("Datos no disponibles");
    } catch {
      fallback = true;
      response = await fetch("./ranking.json?t=" + Date.now(), { cache: "no-store" });
    }
    if (!response.ok) throw new Error("No disponible");
    const data = await response.json();
    const items = data.entries.slice(0, 25).map((entry, index) => {
      const row = document.createElement("li");
      for (const [className, value] of [
        ["rank", String(index + 1).padStart(2, "0")],
        ["name", entry.username],
        ["points", format.format(entry.points) + " pts"]
      ]) {
        const span = document.createElement("span");
        span.className = className;
        span.textContent = value;
        row.appendChild(span);
      }
      return row;
    });
    ranking.replaceChildren(...items);
    empty.hidden = items.length > 0;
    updated.textContent = data.updated_at
      ? (fallback ? "Datos de respaldo: " : "Datos publicados: ") + dateFormat.format(new Date(data.updated_at))
      : "Sin publicar todavía";
  } catch {
    updated.textContent = "No se pudo actualizar";
    if (!ranking.children.length) empty.textContent = "No se pudo cargar el ranking.";
  }
}
refresh();
setInterval(refresh, 30000);
