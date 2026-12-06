from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(..., min_length=4, max_length=12, pattern=r"^[A-Z]{2}\d{2}-\d{5}$")
    nama: str = Field(..., min_length=3, max_length=100)
    sks: int = Field(..., ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None


@app.get("/")
def beranda():
    return {"pesan": "API KRS dengan PostgreSQL berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    sks: int | None = None,
    batas: int = 14,
    db: Session = Depends(get_db),
):
    stmt = select(Matkul).order_by(Matkul.id).limit(batas)
    if sks is not None:
        stmt = select(Matkul).where(Matkul.sks == sks).order_by(Matkul.id).limit(batas)
    return db.scalars(stmt).all()


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str, db: Session = Depends(get_db)):
    item = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if item is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah '{kode}' tidak ditemukan")
    return item


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(body: MatkulIn, db: Session = Depends(get_db)):
    ada = db.scalar(select(Matkul).where(Matkul.kode == body.kode))
    if ada is not None:
        raise HTTPException(status_code=409, detail=f"Kode mata kuliah '{body.kode}' sudah ada")
    item = Matkul(**body.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, body: MatkulIn, db: Session = Depends(get_db)):
    item = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if item is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah '{kode}' tidak ditemukan")
    item.kode = body.kode
    item.nama = body.nama
    item.sks = body.sks
    item.deskripsi = body.deskripsi
    db.commit()
    db.refresh(item)
    return item


@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    item = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if item is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah '{kode}' tidak ditemukan")
    db.delete(item)
    db.commit()