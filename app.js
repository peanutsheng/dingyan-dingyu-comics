const gallery = document.querySelector("#gallery");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const tagFilter = document.querySelector("#tagFilter");
const quoteCount = document.querySelector("#quoteCount");
const tagCount = document.querySelector("#tagCount");
const dialog = document.querySelector("#quoteDialog");
const dialogImage = document.querySelector("#dialogImage");
const canvas = document.querySelector("#posterCanvas");
const dialogTag = document.querySelector("#dialogTag");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogText = document.querySelector("#dialogText");
const dialogMeta = document.querySelector("#dialogMeta");
const toast = document.querySelector("#toast");

let quotes = [];
let currentQuote = null;

const palettes = {
  mountain: ["#f2c84b", "#df5138", "#157a75", "#283044", "#fff7e2"],
  rain: ["#9dd4d1", "#315f72", "#f5b84b", "#293241", "#fffaf0"],
  city: ["#f6a03c", "#2c7a7b", "#d84835", "#222222", "#fff3d1"],
  bridge: ["#cfe7c7", "#d75b42", "#6e5aa8", "#24342f", "#fffaf0"]
};

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = Array.from(text);
  let line = "";
  const lines = [];

  chars.forEach((char) => {
    const testLine = line + char;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = char;
    } else {
      line = testLine;
    }
  });

  if (line) lines.push(line);
  lines.forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
  return lines.length;
}

function drawPoster(targetCanvas, quote, compact = false) {
  const ctx = targetCanvas.getContext("2d");
  const width = targetCanvas.width;
  const height = targetCanvas.height;
  const colors = palettes[quote.scene] || palettes.mountain;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = colors[4];
  ctx.fillRect(0, 0, width, height);

  ctx.lineWidth = compact ? 8 : 18;
  ctx.strokeStyle = colors[3];
  ctx.strokeRect(22, 22, width - 44, height - 44);

  ctx.fillStyle = colors[0];
  ctx.fillRect(46, 46, width - 92, height * 0.54);
  ctx.strokeRect(46, 46, width - 92, height * 0.54);

  drawScene(ctx, quote.scene, colors, width, height, compact);

  ctx.fillStyle = colors[3];
  ctx.font = `900 ${compact ? 18 : 54}px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText("丁言丁语漫画集", 70, height * 0.64);

  ctx.fillStyle = colors[1];
  ctx.fillRect(70, height * 0.67, compact ? 72 : 210, compact ? 8 : 20);

  ctx.fillStyle = colors[3];
  ctx.font = `900 ${compact ? 18 : 58}px -apple-system, BlinkMacSystemFont, sans-serif`;
  wrapText(ctx, quote.text, 70, height * 0.73, width - 140, compact ? 30 : 86);

  ctx.fillStyle = colors[2];
  ctx.font = `800 ${compact ? 12 : 34}px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText(`${quote.teacher} · ${quote.date} · ${quote.tag}`, 70, height - 76);
}

function drawScene(ctx, scene, colors, width, height, compact) {
  const top = 46;
  const sceneHeight = height * 0.54;
  ctx.save();
  ctx.beginPath();
  ctx.rect(46, 46, width - 92, sceneHeight);
  ctx.clip();

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath();
  ctx.arc(width * 0.78, top + sceneHeight * 0.2, width * 0.08, 0, Math.PI * 2);
  ctx.fill();

  if (scene === "rain") {
    ctx.fillStyle = colors[1];
    ctx.fillRect(46, top + sceneHeight * 0.62, width - 92, sceneHeight * 0.38);
    ctx.strokeStyle = colors[3];
    ctx.lineWidth = compact ? 3 : 8;
    for (let x = 100; x < width - 70; x += compact ? 34 : 82) {
      ctx.beginPath();
      ctx.moveTo(x, top + 90);
      ctx.lineTo(x - 24, top + 176);
      ctx.stroke();
    }
    drawPerson(ctx, width * 0.48, top + sceneHeight * 0.68, colors, compact);
  } else if (scene === "city") {
    [0.16, 0.3, 0.46, 0.62, 0.78].forEach((ratio, index) => {
      const buildingWidth = width * 0.1;
      const buildingHeight = sceneHeight * (0.28 + index * 0.055);
      ctx.fillStyle = index % 2 ? colors[2] : colors[1];
      ctx.fillRect(width * ratio, top + sceneHeight - buildingHeight, buildingWidth, buildingHeight);
      ctx.strokeRect(width * ratio, top + sceneHeight - buildingHeight, buildingWidth, buildingHeight);
    });
    drawPerson(ctx, width * 0.5, top + sceneHeight * 0.72, colors, compact);
  } else if (scene === "bridge") {
    ctx.strokeStyle = colors[3];
    ctx.lineWidth = compact ? 8 : 20;
    ctx.beginPath();
    ctx.arc(width * 0.5, top + sceneHeight * 0.95, width * 0.36, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = colors[2];
    ctx.fillRect(46, top + sceneHeight * 0.72, width - 92, sceneHeight * 0.28);
    drawPerson(ctx, width * 0.42, top + sceneHeight * 0.66, colors, compact);
    drawPerson(ctx, width * 0.58, top + sceneHeight * 0.66, colors, compact);
  } else {
    ctx.fillStyle = colors[2];
    ctx.beginPath();
    ctx.moveTo(70, top + sceneHeight);
    ctx.lineTo(width * 0.42, top + sceneHeight * 0.28);
    ctx.lineTo(width * 0.72, top + sceneHeight);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors[1];
    ctx.beginPath();
    ctx.moveTo(width * 0.28, top + sceneHeight);
    ctx.lineTo(width * 0.68, top + sceneHeight * 0.38);
    ctx.lineTo(width - 70, top + sceneHeight);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawPerson(ctx, width * 0.5, top + sceneHeight * 0.7, colors, compact);
  }

  ctx.restore();
}

function drawPerson(ctx, x, y, colors, compact) {
  const scale = compact ? 0.45 : 1;
  ctx.strokeStyle = colors[3];
  ctx.fillStyle = colors[1];
  ctx.lineWidth = 10 * scale;
  ctx.beginPath();
  ctx.arc(x, y - 82 * scale, 34 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - 46 * scale);
  ctx.lineTo(x, y + 58 * scale);
  ctx.moveTo(x - 58 * scale, y - 8 * scale);
  ctx.lineTo(x + 58 * scale, y - 8 * scale);
  ctx.moveTo(x, y + 58 * scale);
  ctx.lineTo(x - 48 * scale, y + 130 * scale);
  ctx.moveTo(x, y + 58 * scale);
  ctx.lineTo(x + 48 * scale, y + 130 * scale);
  ctx.stroke();
}

function createCard(quote) {
  const card = document.createElement("article");
  card.className = "card";

  const poster = quote.image ? document.createElement("img") : document.createElement("canvas");
  poster.className = "cardPoster";
  if (quote.image) {
    poster.src = quote.image;
    poster.alt = `${quote.text} 的漫画图`;
  } else {
    poster.width = 600;
    poster.height = 800;
    poster.setAttribute("role", "img");
    poster.setAttribute("aria-label", `${quote.text} 的漫画缩略图`);
    drawPoster(poster, quote, true);
  }
  poster.addEventListener("click", () => openQuote(quote));

  const body = document.createElement("div");
  body.className = "cardBody";
  body.innerHTML = `
    <span class="pill">${quote.tag}</span>
    <p class="quote">${quote.text}</p>
    <p class="meta">${quote.teacher} · ${quote.date}</p>
  `;

  const actions = document.createElement("div");
  actions.className = "cardActions";

  const viewButton = document.createElement("button");
  viewButton.type = "button";
  viewButton.textContent = "查看原文";
  viewButton.addEventListener("click", () => openQuote(quote));

  const copyButton = document.createElement("button");
  copyButton.type = "button";
  copyButton.className = "secondary";
  copyButton.textContent = "复制";
  copyButton.addEventListener("click", () => copyQuote(quote.text));

  const downloadButton = document.createElement("button");
  downloadButton.type = "button";
  downloadButton.className = "secondary";
  downloadButton.textContent = "下载";
  downloadButton.addEventListener("click", () => downloadQuote(quote));

  actions.append(viewButton, copyButton, downloadButton);
  card.append(poster, body, actions);
  return card;
}

function render() {
  const keyword = searchInput.value.trim().toLowerCase();
  const selectedTag = tagFilter.value;
  const filtered = quotes.filter((quote) => {
    const text = `${quote.text} ${quote.teacher} ${quote.date} ${quote.tag}`.toLowerCase();
    return text.includes(keyword) && (selectedTag === "all" || quote.tag === selectedTag);
  });

  gallery.replaceChildren(...filtered.map(createCard));
  emptyState.hidden = filtered.length !== 0;
  quoteCount.textContent = String(quotes.length);
}

function openQuote(quote) {
  currentQuote = quote;
  toast.textContent = "";
  if (quote.image) {
    dialogImage.src = quote.image;
    dialogImage.alt = `${quote.text} 的完整漫画图`;
    dialogImage.hidden = false;
    canvas.hidden = true;
  } else {
    dialogImage.hidden = true;
    canvas.hidden = false;
    drawPoster(canvas, quote);
  }
  dialogTag.textContent = quote.tag;
  dialogTitle.textContent = "完整漫画图";
  dialogText.textContent = quote.text;
  dialogMeta.textContent = `${quote.teacher} · ${quote.date}`;
  dialog.showModal();
}

async function copyQuote(text) {
  await navigator.clipboard.writeText(text);
  toast.textContent = "已复制金句文字";
}

function downloadQuote(quote) {
  const link = document.createElement("a");
  link.download = `${quote.id}-${quote.tag}-金句漫画.png`;
  if (quote.image) {
    link.href = quote.image;
  } else {
    drawPoster(canvas, quote);
    link.href = canvas.toDataURL("image/png");
  }
  link.click();
  toast.textContent = "已开始下载漫画图";
}

document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
document.querySelector("#copyButton").addEventListener("click", () => {
  if (currentQuote) copyQuote(currentQuote.text);
});
document.querySelector("#downloadButton").addEventListener("click", () => {
  if (currentQuote) downloadQuote(currentQuote);
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
searchInput.addEventListener("input", render);
tagFilter.addEventListener("change", render);

fetch("quotes.json")
  .then((response) => response.json())
  .then((items) => {
    quotes = items;
    const tags = [...new Set(quotes.map((quote) => quote.tag))];
    tagCount.textContent = String(tags.length);
    tags.forEach((tag) => {
      const option = document.createElement("option");
      option.value = tag;
      option.textContent = tag;
      tagFilter.append(option);
    });
    render();
  });
