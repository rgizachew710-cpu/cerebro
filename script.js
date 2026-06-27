const imageCaptions = [
  "Increased intracranial pressure diagram showing CSF, blood volume, brain tissue, and normal versus elevated pressure.",
  "Neuroimaging reference from the source document showing brain and vascular structures.",
  "Clinical/surgical reference image included in the research document.",
  "Intracranial pressure monitoring diagram showing intraventricular, subdural, epidural, and intraparenchymal probe positions.",
  "Optic nerve sheath diameter visual showing the non-invasive ultrasound pathway discussed in the paper.",
  "Prototype head-mounted CEREBRO-LOGIC hardware photograph from the document.",
  "Close-up of the prototype hardware with an active indicator."
];

const canvas = document.getElementById("signal-canvas");
const ctx = canvas.getContext("2d");
let points = [];

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  points = Array.from({ length: 54 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.32,
    vy: (Math.random() - 0.5) * 0.32
  }));
}

function drawCanvas() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.strokeStyle = "rgba(49, 215, 255, 0.16)";
  ctx.fillStyle = "rgba(94, 242, 177, 0.55)";

  points.forEach((point) => {
    point.x += point.vx;
    point.y += point.vy;
    if (point.x < 0 || point.x > window.innerWidth) point.vx *= -1;
    if (point.y < 0 || point.y > window.innerHeight) point.vy *= -1;
  });

  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const a = points[i];
      const b = points[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance < 145) {
        ctx.globalAlpha = 1 - distance / 145;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  ctx.globalAlpha = 1;
  points.forEach((point) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });

  requestAnimationFrame(drawCanvas);
}

function setupReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.16 }
  );
  document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));
}

function createGallery() {
  const gallery = document.getElementById("image-gallery");
  imageCaptions.forEach((caption, index) => {
    const figure = document.createElement("figure");
    figure.className = "image-card reveal";
    figure.innerHTML = `
      <img src="assets/image${index + 1}.png" alt="${caption}">
      <figcaption>${caption}</figcaption>
    `;
    gallery.appendChild(figure);
  });
}

function cleanStyleName(style) {
  return String(style || "").toLowerCase();
}

function isHeading(item) {
  const text = item.text || "";
  const style = cleanStyleName(item.style);
  return style.includes("heading") || /^((section|part)\s+\d+|future development plan|analytical framework|summary\b)/i.test(text);
}

function headingLevel(item) {
  const style = cleanStyleName(item.style);
  if (style.includes("heading 1")) return 2;
  if (style.includes("heading 3")) return 3;
  if (style.includes("heading 4")) return 4;
  if (/^(future development plan|analytical framework|summary\b)/i.test(item.text || "")) return 2;
  if (/^((section|part)\s+\d+)/i.test(item.text || "")) return 3;
  return 3;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatInline(text, query = "") {
  let safe = escapeHtml(text);
  safe = safe.replace(/\$\$(.*?)\$\$/g, '<span class="math-block">$1</span>');
  safe = safe.replace(/\$(.*?)\$/g, '<span class="math-inline">$1</span>');
  if (query.trim()) {
    const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    safe = safe.replace(new RegExp(`(${escaped})`, "gi"), "<mark>$1</mark>");
  }
  return safe;
}

function renderTable(rows, query) {
  if (!rows || !rows.length) return "";
  const [head, ...body] = rows;
  return `
    <div class="paper-table-wrap">
      <table>
        <thead><tr>${head.map((cell) => `<th>${formatInline(cell, query)}</th>`).join("")}</tr></thead>
        <tbody>
          ${body.map((row) => `<tr>${row.map((cell) => `<td>${formatInline(cell, query)}</td>`).join("")}</tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderPaper(items, query = "") {
  const body = document.getElementById("paper-body");
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? items.filter((item) => {
        const text = item.type === "table" ? item.rows.flat().join(" ") : item.text;
        return text.toLowerCase().includes(normalizedQuery);
      })
    : items;

  if (!filtered.length) {
    body.innerHTML = "<p>No matching research blocks found.</p>";
    return;
  }

  body.innerHTML = filtered
    .map((item) => {
      if (item.type === "table") return renderTable(item.rows, query);
      if (isHeading(item)) {
        const level = headingLevel(item);
        return `<h${level}>${formatInline(item.text, query)}</h${level}>`;
      }
      return `<p class="paper-line">${formatInline(item.text, query)}</p>`;
    })
    .join("");
}

async function loadPaper() {
  const response = await fetch("data/content.json");
  const items = await response.json();
  renderPaper(items);
  const input = document.getElementById("paper-search");
  input.addEventListener("input", () => renderPaper(items, input.value));
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawCanvas();
createGallery();
setupReveal();
loadPaper().catch(() => {
  document.getElementById("paper-body").innerHTML =
    "<p>The research paper could not be loaded. Check that data/content.json exists beside the website files.</p>";
});
