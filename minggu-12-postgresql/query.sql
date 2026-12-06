-- Soal 2: Tambah diri ke tabel mahasiswa & ambil 3 mata kuliah ke tabel krs (semester 3)
INSERT INTO mahasiswa (nim, nama)
VALUES ('123140049', 'Nahli Saud Ramdani');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
VALUES
  ((SELECT id FROM mahasiswa WHERE nim = '123140049'), 1, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '123140049'), 2, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '123140049'), 3, 3);

-- Soal 3: Query KRS lengkap semester 3 dengan JOIN tiga tabel
SELECT
  m.nim,
  m.nama AS mahasiswa,
  mk.kode,
  mk.nama AS mata_kuliah,
  mk.sks,
  k.semester
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

-- Soal 4: Total SKS per mahasiswa yang di atas 6 (GROUP BY dan HAVING)
SELECT
  m.nim,
  m.nama AS mahasiswa,
  SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC;