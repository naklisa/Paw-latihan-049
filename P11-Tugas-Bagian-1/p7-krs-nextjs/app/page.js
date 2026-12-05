"use client";

import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [errorKolom, setErrorKolom] = useState({});
  const [errorUmum, setErrorUmum] = useState("");

  async function ambilMatkul() {
    setMemuat(true);
    setErrorUmum("");
    try {
      const res = await fetch(`${API_URL}/matkul`);
      if (!res.ok) throw new Error("Gagal mengambil data mata kuliah");
      const data = await res.json();
      setMatkul(data);
    } catch (err) {
      setErrorUmum(err.message);
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    ambilMatkul();
  }, []);

  async function handleTambah(e) {
    e.preventDefault();
    setErrorKolom({});
    setErrorUmum("");

    const sksKirim = sks.trim() === "" ? "" : Number.isNaN(Number(sks)) ? sks : Number(sks);

    try {
      const res = await fetch(`${API_URL}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode, nama, sks: sksKirim }),
      });

      if (res.status === 422) {
        const data = await res.json();
        const baru = {};
        for (const item of data.detail || []) {
          const kolom = item.loc?.[item.loc.length - 1];
          if (kolom) baru[kolom] = item.msg;
        }
        setErrorKolom(baru);
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        setErrorUmum(data.detail || "Gagal menambah mata kuliah");
        return;
      }

      setKode("");
      setNama("");
      setSks("");
      ambilMatkul();
    } catch (err) {
      setErrorUmum(err.message);
    }
  }

  async function handleHapus(kodeHapus) {
    const res = await fetch(`${API_URL}/matkul/${encodeURIComponent(kodeHapus)}`, {
      method: "DELETE",
    });
    if (res.ok) ambilMatkul();
  }

  return (
    <main style={{ maxWidth: 640, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Mata Kuliah (KRS)</h1>

      <form onSubmit={handleTambah} noValidate style={{ display: "grid", gap: "0.75rem", marginBottom: "2rem" }}>
        <div>
          <label>Kode (contoh: IF25-22099)</label>
          <input
            type="text"
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            style={{ display: "block", width: "100%", padding: "0.4rem" }}
          />
          {errorKolom.kode && <p style={{ color: "crimson", margin: "0.25rem 0 0" }}>{errorKolom.kode}</p>}
        </div>

        <div>
          <label>Nama Mata Kuliah</label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            style={{ display: "block", width: "100%", padding: "0.4rem" }}
          />
          {errorKolom.nama && <p style={{ color: "crimson", margin: "0.25rem 0 0" }}>{errorKolom.nama}</p>}
        </div>

        <div>
          <label>SKS (1–6)</label>
          <input
            type="text"
            value={sks}
            onChange={(e) => setSks(e.target.value)}
            style={{ display: "block", width: "100%", padding: "0.4rem" }}
          />
          {errorKolom.sks && <p style={{ color: "crimson", margin: "0.25rem 0 0" }}>{errorKolom.sks}</p>}
        </div>

        {errorUmum && <p style={{ color: "crimson", margin: 0 }}>{errorUmum}</p>}
        <button type="submit" style={{ padding: "0.5rem 1rem", width: "fit-content" }}>
          Tambah Mata Kuliah
        </button>
      </form>

      {memuat ? (
        <p>Memuat data...</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "0.5rem" }}>
          {matkul.map((m) => (
            <li
              key={m.kode}
              style={{ border: "1px solid #ccc", padding: "0.75rem", display: "flex", justifyContent: "space-between" }}
            >
              <span>
                <strong>{m.kode}</strong> — {m.nama} ({m.sks} SKS)
              </span>
              <button onClick={() => handleHapus(m.kode)}>Hapus</button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}