/* Caesar Cipher Modular
   Huruf  : E(x) = (x + k) mod 26   |  D(x) = (x - k) mod 26
   Angka  : E(d) = (d + k) mod 10   |  D(d) = (d - k) mod 10
*/

const $ = (id) => document.getElementById(id);

const EXAMPLE = { name: "Budi Santoso", date: "17-08-2005" };
let mode = "enc"; // "enc" | "dec"

/* ---------- Matematika ---------- */

// Modulo yang selalu non-negatif (berbeda dengan % di JavaScript)
const mod = (n, m) => ((n % m) + m) % m;

function transformChar(ch, k, dir) {
  const c = ch.charCodeAt(0);

  if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
    const base = c <= 90 ? 65 : 97;
    const x = c - base;
    const y = mod(x + dir * k, 26);
    return { type: "huruf", x, y, m: 26, k, out: String.fromCharCode(base + y) };
  }

  if (c >= 48 && c <= 57) {
    const x = c - 48;
    const kd = k % 10;
    const y = mod(x + dir * kd, 10);
    return { type: "angka", x, y, m: 10, k: kd, out: String(y) };
  }

  return { type: "lain", out: ch };
}

function transformText(text, k, dir) {
  return Array.from(text).map((ch) => ({ ch, ...transformChar(ch, k, dir) }));
}

/* ---------- Pembantu ---------- */

function maskDate(value) {
  const d = value.replace(/\D/g, "").slice(0, 8);
  let out = d.slice(0, 2);
  if (d.length > 2) out += "-" + d.slice(2, 4);
  if (d.length > 4) out += "-" + d.slice(4);
  return out;
}

function isValidDate(s) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
  if (!m) return null; // belum lengkap
  const d = +m[1], mo = +m[2], y = +m[3];
  if (y < 1900 || y > new Date().getFullYear()) return false;
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}

function getKey() {
  const n = parseInt($("key").value, 10);
  if (Number.isNaN(n)) return 3;
  return Math.min(25, Math.max(1, n));
}

function setKey(n) {
  n = Math.min(25, Math.max(1, n));
  $("key").value = n;
  $("keyRange").value = n;
  process();
}

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------- Tampilan ---------- */

function renderSteps(tbodyId, items, dir) {
  const tbody = $(tbodyId);
  tbody.innerHTML = "";

  if (!items.length) {
    const tr = document.createElement("tr");
    tr.className = "empty-row";
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "Belum ada data.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  const op = dir === 1 ? "+" : "−";

  items.forEach((it) => {
    const tr = document.createElement("tr");
    const cells = [];

    const shown = it.ch === " " ? "␣" : it.ch;
    cells.push({ text: shown });
    cells.push({ tag: it.type });

    if (it.type === "lain") {
      cells.push({ text: "—" });
      cells.push({ text: "tidak diubah", cls: "calc" });
    } else {
      cells.push({ text: String(it.x) });
      cells.push({ text: `(${it.x} ${op} ${it.k}) mod ${it.m} = ${it.y}`, cls: "calc" });
    }
    cells.push({ text: it.out === " " ? "␣" : it.out, cls: "out" });

    cells.forEach((c) => {
      const td = document.createElement("td");
      if (c.cls) td.className = c.cls;
      if (c.tag) {
        const s = document.createElement("span");
        s.className = "tag " + c.tag;
        s.textContent = c.tag;
        td.appendChild(s);
      } else {
        td.textContent = c.text;
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

function setResult(id, text) {
  const el = $(id);
  el.textContent = text || "—";
  el.classList.toggle("empty", !text);
}

function updateLabels() {
  const enc = mode === "enc";
  document.body.classList.toggle("dec", !enc);

  $("btnEnc").classList.toggle("active", enc);
  $("btnDec").classList.toggle("active", !enc);
  $("btnEnc").setAttribute("aria-pressed", enc);
  $("btnDec").setAttribute("aria-pressed", !enc);

  $("lblName").textContent = enc ? "Nama lengkap" : "Nama terenkripsi";
  $("lblDate").textContent = enc ? "Tanggal lahir" : "Tanggal lahir terenkripsi";
  $("name").placeholder = enc ? "Contoh: Budi Santoso" : "Contoh: Exgl Vdqwrvr";
  $("date").placeholder = enc ? "dd-mm-yyyy" : "00-00-0000";

  $("resultTitle").textContent = enc ? "Hasil Enkripsi" : "Hasil Dekripsi";
  $("tagName").textContent = enc ? "terenkripsi" : "asli";
  $("tagDate").textContent = enc ? "terenkripsi" : "asli";
  $("swapTo").textContent = enc ? "dekripsi" : "enkripsi";
}

function updateFormula(k, dir) {
  const kd = k % 10;
  const sym = dir === 1 ? "+" : "−";
  const f = dir === 1 ? "E" : "D";
  $("fLetter").textContent = `${f}(x) = (x ${sym} ${k}) mod 26`;
  $("fDigit").textContent = `${f}(d) = (d ${sym} ${kd}) mod 10`;
  $("fDigitNote").textContent =
    kd === 0
      ? `Angka memakai k mod 10 = ${kd}, jadi angka tidak berubah (coba kunci lain).`
      : `Angka memakai k mod 10 = ${kd}.`;
}

function updateDateHint(value) {
  const hint = $("dateHint");
  const input = $("date");
  hint.className = "hint";
  input.classList.remove("valid", "invalid");

  if (mode === "dec") {
    hint.textContent = "Masukkan tanggal hasil enkripsi, contoh: 40-31-5338.";
    return;
  }
  if (!value) {
    hint.textContent = "Format: dd-mm-yyyy (tanda “-” terisi otomatis).";
    return;
  }
  const v = isValidDate(value);
  if (v === null) {
    hint.textContent = "Lanjutkan mengetik, formatnya dd-mm-yyyy.";
  } else if (v) {
    hint.textContent = "Tanggal valid ✓";
    hint.classList.add("ok");
    input.classList.add("valid");
  } else {
    hint.textContent = "Tanggal tidak valid. Periksa hari, bulan, dan tahun.";
    hint.classList.add("bad");
    input.classList.add("invalid");
  }
}

/* ---------- Proses utama ---------- */

function process() {
  const k = getKey();
  const dir = mode === "enc" ? 1 : -1;

  const nameVal = $("name").value;
  const dateVal = $("date").value;

  const nameRes = transformText(nameVal, k, dir);
  const dateRes = transformText(dateVal, k, dir);

  const nameOut = nameRes.map((r) => r.out).join("");
  const dateOut = dateRes.map((r) => r.out).join("");

  setResult("outName", nameOut);
  setResult("outDate", dateOut);

  renderSteps("stepsName", nameRes, dir);
  renderSteps("stepsDate", dateRes, dir);
  updateFormula(k, dir);
  updateDateHint(dateVal);

  $("btnSwap").disabled = !(nameOut || dateOut);
}

function setMode(newMode) {
  mode = newMode;
  updateLabels();
  process();
}

/* ---------- Event ---------- */

$("btnEnc").addEventListener("click", () => setMode("enc"));
$("btnDec").addEventListener("click", () => setMode("dec"));

$("keyRange").addEventListener("input", (e) => setKey(+e.target.value));
$("key").addEventListener("input", (e) => {
  const n = parseInt(e.target.value, 10);
  if (!Number.isNaN(n)) $("keyRange").value = Math.min(25, Math.max(1, n));
  process();
});
$("key").addEventListener("blur", () => setKey(getKey()));
$("keyMinus").addEventListener("click", () => setKey(getKey() - 1));
$("keyPlus").addEventListener("click", () => setKey(getKey() + 1));

$("name").addEventListener("input", process);
$("date").addEventListener("input", (e) => {
  e.target.value = maskDate(e.target.value);
  process();
});

$("btnExample").addEventListener("click", () => {
  const k = getKey();
  if (mode === "enc") {
    $("name").value = EXAMPLE.name;
    $("date").value = EXAMPLE.date;
  } else {
    // Mode dekripsi: isi contoh yang sudah terenkripsi dengan kunci saat ini
    $("name").value = transformText(EXAMPLE.name, k, 1).map((r) => r.out).join("");
    $("date").value = transformText(EXAMPLE.date, k, 1).map((r) => r.out).join("");
  }
  process();
  toast("Contoh terisi: " + EXAMPLE.name);
});

$("btnClear").addEventListener("click", () => {
  $("name").value = "";
  $("date").value = "";
  process();
  $("name").focus();
});

$("btnSwap").addEventListener("click", () => {
  const n = $("outName").classList.contains("empty") ? "" : $("outName").textContent;
  const d = $("outDate").classList.contains("empty") ? "" : $("outDate").textContent;
  mode = mode === "enc" ? "dec" : "enc";
  $("name").value = n;
  $("date").value = d;
  updateLabels();
  process();
  toast(mode === "dec" ? "Hasil enkripsi dipindah ke input dekripsi" : "Hasil dekripsi dipindah ke input enkripsi");
});

document.querySelectorAll(".copy").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const el = $(btn.dataset.copy);
    if (el.classList.contains("empty")) return toast("Belum ada hasil untuk disalin");
    const text = el.textContent;
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("Tersalin ✓");
  });
});

updateLabels();
process();
