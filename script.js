    const PALETTES = [
      ["#f472b6","#8b5cf6"], ["#22d3ee","#3b82f6"], ["#34d399","#06b6d4"],
      ["#facc15","#f97316"], ["#fb7185","#e11d48"], ["#a78bfa","#4f46e5"],
      ["#84cc16","#14b8a6"], ["#60a5fa","#c084fc"],
    ];
    const cv = document.getElementById("cv");
    const ctx = cv.getContext("2d");
    const $ = id => document.getElementById(id);
    let palette = 0, shape = "circle";

    const chips = $("chips");
    PALETTES.forEach((p, i) => {
      const b = document.createElement("button");
      b.className = "chip" + (i === 0 ? " on" : "");
      b.style.background = `linear-gradient(135deg,${p[0]},${p[1]})`;
      b.dataset.i = i;
      chips.appendChild(b);
    });

    function drawRounded(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
    function hexPath(cx, cy, r) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i - Math.PI / 2;
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    }

    function draw() {
      const [c1, c2] = PALETTES[palette];
      const initials = ($("name").value.trim() || "?").toUpperCase().slice(0, 2);
      const size = 400;
      ctx.clearRect(0, 0, size, size);

      const g = ctx.createLinearGradient(0, 0, size, size);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g;

      if (shape === "circle") { ctx.beginPath(); ctx.arc(size/2, size/2, size/2, 0, Math.PI*2); ctx.fill(); }
      else if (shape === "rounded") { drawRounded(0, 0, size, size, 90); ctx.fill(); }
      else { hexPath(size/2, size/2, size/2); ctx.fill(); }

      // Seeded decoration for variety
      const seed = $("seed").value || initials;
      let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      ctx.fillStyle = "rgba(255,255,255,.12)";
      for (let i = 0; i < 6; i++) {
        h = (h * 1103515245 + 12345) >>> 0;
        const x = (h % 400), y = ((h >> 8) % 400), r = 30 + (h >> 16) % 60;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 150px Segoe UI, Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,.25)"; ctx.shadowBlur = 20;
      ctx.fillText(initials, size/2, size/2 + 8);
    }

    chips.addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      palette = +b.dataset.i;
      chips.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === b));
      refresh();
    });
    $("shapes").addEventListener("click", e => {
      const b = e.target.closest(".shape"); if (!b) return;
      shape = b.dataset.s;
      $("shapes").querySelectorAll(".shape").forEach(x => x.classList.toggle("on", x === b));
      refresh();
    });
    $("name").addEventListener("input", refresh);
    $("seed").addEventListener("input", refresh);
    $("random").addEventListener("click", () => {
      palette = Math.floor(Math.random() * PALETTES.length);
      shape = ["circle","rounded","hex"][Math.floor(Math.random()*3)];
      $("seed").value = Math.random().toString(36).slice(2, 8);
      chips.querySelectorAll(".chip").forEach((x, i) => x.classList.toggle("on", i === palette));
      $("shapes").querySelectorAll(".shape").forEach(x => x.classList.toggle("on", x.dataset.s === shape));
      refresh();
    });
    $("download").addEventListener("click", () => {
      const a = document.createElement("a");
      a.download = "avatar.png";
      a.href = cv.toDataURL("image/png");
      a.click();
    });

    function refresh() {
      $("preview").style.animation = "none"; void $("preview").offsetWidth; $("preview").style.animation = "";
      draw();
    }
    draw();
  
