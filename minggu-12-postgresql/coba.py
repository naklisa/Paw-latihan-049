from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    # Soal 3: Tambah 1 mata kuliah (cek dulu agar aman saat dijalankan 2 kali)
    ada = db.scalar(select(Matkul).where(Matkul.kode == "IF25-22099"))
    if ada is None:
        db.add(Matkul(kode="IF25-22099", nama="Kecerdasan Buatan", sks=3))
        db.commit()
        print("Berhasil menambahkan IF25-22099.")
    else:
        print("IF25-22099 sudah tersimpan di PostgreSQL.")

    # Soal 2: Cetak mata kuliah ber-SKS 3 urut nama
    stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    print("\nDaftar mata kuliah 3 SKS (urut nama):")
    for m in db.scalars(stmt).all():
        print(f"- {m.kode} | {m.nama} ({m.sks} SKS)")