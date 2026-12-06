"use client";

import { useRef, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const [kategori, setKategori] = useState("");
  const [poin, setPoin] = useState([]);
  const controllerRef = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    setGalat("");
    setStatus("Meringkas pengumuman... perkiraan waktu 3–10 detik.");
    setMemuat(true);

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const res = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      if (res.status === 502) {
        const data = await res.json().catch(() => ({}));
        setGalat(`Galat 502: ${data.detail || "Layanan AI sedang bermasalah atau respons tidak valid."}`);
        setStatus("");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const pesan = Array.isArray(data.detail)
          ? data.detail.map((d) => d.msg).join("; ")
          : data.detail || `Permintaan gagal (${res.status}).`;
        setGalat(pesan);
        setStatus("");
        return;
      }

      const data = await res.json();
      setKategori(data.kategori);
      setPoin(data.poin);
      setStatus("Ringkasan selesai. Silakan periksa atau sunting hasil di bawah.");
    } catch (err) {
      if (err.name === "AbortError") {
        setStatus("Permintaan dibatalkan oleh pengguna.");
      } else {
        setGalat("Gagal terhubung ke server FastAPI. Pastikan server aktif lalu coba lagi.");
        setStatus("");
      }
    } finally {
      setMemuat(false);
      controllerRef.current = null;
    }
  }

  function handleBatal() {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
  }

  function ubahPoin(idx, nilaiBaru) {
    setPoin((prev) => prev.map((p, i) => (i === idx ? nilaiBaru : p)));
  }

  return (
    <main style={{ maxWidth: 680, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Ringkas Pengumuman</h1>

      <form onSubmit={handleRingkas} style={{ display: "grid", gap: "0.75rem" }}>
        <label htmlFor="teks">Teks Pengumuman (50–4900 karakter)</label>
        <textarea
          id="teks"
          rows={6}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel pengumuman kampus minimal 50 karakter..."
          style={{ width: "100%", padding: "0.6rem" }}
        />
        <small style={{ color: "#555" }}>Jumlah karakter: {teks.length} / 4900</small>

        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="submit" disabled={memuat} style={{ padding: "0.5rem 1rem" }}>
            {memuat ? "Sedang meringkas..." : "Ringkas"}
          </button>
          {memuat && (
            <button type="button" onClick={handleBatal} style={{ padding: "0.5rem 1rem" }}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {status && <p style={{ marginTop: "1rem", color: "#1d4ed8" }}>{status}</p>}
      {galat && (
        <p role="alert" style={{ marginTop: "1rem", color: "crimson", fontWeight: 600 }}>
          {galat}
        </p>
      )}

      {poin.length > 0 && (
        <section style={{ marginTop: "1.5rem", border: "1px solid #cbd5e1", borderRadius: 8, padding: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <h2 style={{ margin: 0, fontSize: "1.1rem" }}>Hasil Ringkasan (Dapat Diedit)</h2>
            <span
              style={{
                background: "#dbeafe",
                color: "#1e40af",
                fontSize: "0.8rem",
                fontWeight: 700,
                padding: "0.15rem 0.5rem",
                borderRadius: 999,
              }}
            >
              Dibuat AI
            </span>
          </div>

          <label style={{ display: "block", marginBottom: "0.75rem" }}>
            Kategori:{" "}
            <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
              <option value="akademik">akademik</option>
              <option value="beasiswa">beasiswa</option>
              <option value="kegiatan">kegiatan</option>
              <option value="umum">umum</option>
            </select>
          </label>

          <div style={{ display: "grid", gap: "0.5rem" }}>
            {poin.map((item, i) => (
              <input
                key={i}
                type="text"
                value={item}
                onChange={(e) => ubahPoin(i, e.target.value)}
                style={{ width: "100%", padding: "0.45rem" }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}