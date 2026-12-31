import sqlite3
from contextlib import closing

import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from analyzer import analyze, columns

app = FastAPI(title="Cyber Incident Analyzer")

# Allow our front end to talk to this backend
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_methods=["*"], allow_headers=["*"])


def database(sql, values=()):
    with closing(sqlite3.connect("history.db")) as db, db:
        db.execute("""CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY, time TEXT DEFAULT CURRENT_TIMESTAMP,
            file TEXT, total INTEGER, attacks INTEGER)""")
        db.row_factory = sqlite3.Row
        return [dict(row) for row in db.execute(sql, values)]


@app.post("/analyze")
def analyze_file(file: UploadFile = File(...)):
    try:
        data = pd.read_csv(file.file, nrows=1000)
    except Exception:
        raise HTTPException(400, "Please upload a valid CSV file.")

    missing = [c for c in columns if c not in data.columns]
    if missing:
        raise HTTPException(400, f"Missing columns: {', '.join(missing[:5])}")
    if data.empty:
        raise HTTPException(400, "The file has no rows.")

    try:
        results = analyze(data)
    except ValueError:
        raise HTTPException(400, "Some columns contain the wrong type of value.")

    attacks = sum(r["type"] != "Normal" for r in results)
    database("INSERT INTO reports (file, total, attacks) VALUES (?, ?, ?)",
             (file.filename, len(results), attacks))

    return {"total": len(results), "attacks": attacks, "results": results}


@app.get("/history")
def history():
    return database("SELECT * FROM reports ORDER BY id DESC LIMIT 20")
from ai import router
app.include_router(router)
from fastapi.staticfiles import StaticFiles
app.mount('/', StaticFiles(directory='frontend/dist', html=True))
