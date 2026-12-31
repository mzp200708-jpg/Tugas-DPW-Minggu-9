const KUNCI = "produkAmba";
const HALAMAN_TABEL = "produk.html";

const dataAwal = [
  ["Latte", "Minuman", 25000], ["Americano", "Minuman", 17000],
  ["Luwak Coffee", "Minuman", 23000], ["Espresso", "Minuman", 17000],
  ["Arabica Coffee", "Minuman", 15000], ["Beef Yoshinoya Rice", "Makanan", 32000],
  ["Chicken Katsu with Curry", "Makanan", 25000], ["Fried Rice", "Makanan", 18000],
  ["Mac n' Cheese", "Makanan", 28000], ["French Fries", "Makanan", 14000]
].map(([nama, kategori, harga], i) => ({
  id: i + 1, nama, kategori, harga, status: "Tersedia", deskripsi: ""
}));

function ambil() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) || dataAwal;
  } catch {
    return dataAwal;
  }
}

function simpan(daftar) {
  localStorage.setItem(KUNCI, JSON.stringify(daftar));
}

// cegah teks dari form terbaca sebagai HTML
function aman(teks) {
  const div = document.createElement("div");
  div.textContent = teks;
  return div.innerHTML;
}

/* DASHBOARD */
const kartu = document.querySelectorAll(".ringkasan .kartu p");
if (kartu.length === 3) {
  const daftar = ambil();
  const tersedia = daftar.filter((p) => p.status === "Tersedia").length;
  kartu[0].textContent = daftar.length;
  kartu[1].textContent = tersedia;
  kartu[2].textContent = daftar.length - tersedia;
}

/* TAMBAH DAN EDIT */
const form = document.querySelector("form");
if (form && form.elements.kategori) {
  const modeEdit = location.pathname.includes("edit-produk");
  const parameter = new URLSearchParams(location.search);
  let id = Number(parameter.get("id"));
  const kolom = ["nama", "kategori", "harga", "status", "deskripsi"];

  if (modeEdit) {
    const daftar = ambil();
    let produk = daftar.find((p) => p.id === id);

    if (!parameter.has("id")) {
      produk = daftar[0];
      if (produk) {
        id = produk.id;
        parameter.set("id", id);
        history.replaceState(null, "", `${location.pathname}?${parameter}`);
      }
    }

    if (produk) {
      kolom.forEach((k) => (form.elements[k].value = produk[k]));
    } else {
      location.replace(HALAMAN_TABEL);
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const daftar = ambil();
    const isi = {};
    kolom.forEach((k) => (isi[k] = form.elements[k].value.trim()));
    isi.harga = Number(isi.harga);

    if (modeEdit) {
      const i = daftar.findIndex((p) => p.id === id);
      daftar[i] = { id, ...isi };
    } else {
      const idBaru = Math.max(0, ...daftar.map((p) => p.id)) + 1;
      daftar.push({ id: idBaru, ...isi });
    }

    simpan(daftar);
    location.href = HALAMAN_TABEL;
  });
}

/* TABEL ADMIN */
const tbody = document.querySelector("tbody");
if (tbody) {
  const tampilkan = () => {
    tbody.innerHTML = ambil().map((p, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${aman(p.nama)}</td>
        <td>${aman(p.kategori)}</td>
        <td>Rp ${p.harga.toLocaleString("id-ID")}</td>
        <td><span class="badge ${p.status.toLowerCase()}">${p.status}</span></td>
        <td>
          <div class="aksi">
            <a class="btn-lihat" href="../detail-produk.html">Lihat</a>
            <a class="btn-edit" href="edit-produk.html?id=${p.id}">Edit</a>
            <button type="button" class="btn-hapus" data-id="${p.id}">Hapus</button>
          </div>
        </td>
      </tr>`).join("");
  };

  tbody.addEventListener("click", (e) => {
    const tombol = e.target.closest(".btn-hapus");
    if (!tombol || !confirm("Hapus produk ini?")) return;
    simpan(ambil().filter((p) => p.id !== Number(tombol.dataset.id)));
    tampilkan();
  });

  tampilkan();
}