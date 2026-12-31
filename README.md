# Cyber Incident Analyzer

**Live demo:** https://cyber-incident-analyzer.onrender.com (the first visit may take a minute)

A web application that finds likely attacks in network traffic data using machine learning, and gives first-step guidance for cyber incidents described in plain English.

## The problem

Security data is hard to read, and many people do not know what to do first after a cyber incident. This project addresses both:

| User | What they give | What they get |
|---|---|---|
| Analyst or student with traffic data | A CSV in UNSW-NB15 format | Attack type, severity, reasons, suggested action |
| Person facing a problem | A description in their own words | First steps, urgent helplines, complaint draft |

## Features

- **Detection:** classifies each connection as Normal or one of 9 attack types
- **Explanation:** shows the three details that most pushed the model towards its answer
- **Severity and action:** Critical, High, Medium or Low, with a suggested response
- **Honest uncertainty:** results under 60% confidence are marked for review, with a second possible type where relevant
- **Dashboard:** alert level, connection strip, risk grid, incident list, review (Confirmed or False alarm), keyboard shortcuts, CSV export
- **Model check:** if the file contains real answers (`attack_cat`), the app compares them with the predictions
- **Get help:** AI guidance, urgent warning box, action checklist, proof list and complaint draft
- **History:** a summary of each analyzed file

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React dashboard]
    F -->|CSV file| A["/analyze"]
    F -->|Problem text| K["/ask"]
    F -->|Past reports| H["/history"]
    A --> M[XGBoost model] --> R[Severity and action rules]
    A --> D[(SQLite)]
    H --> D
    K --> G[Google Gemini API]
```

## Tech stack

| Part | Technology |
|---|---|
| Machine learning | Python, XGBoost, scikit-learn, pandas, joblib |
| Backend | FastAPI, Uvicorn |
| Database | SQLite |
| Front end | React, TypeScript, Vite, lucide-react |
| AI guidance | Google Gemini (`gemini-3.5-flash-lite`) |

## Dataset

**UNSW-NB15** was created in 2015 at the University of New South Wales. It holds normal and attack traffic generated in a lab.

| Set | Rows |
|---|---|
| Training | 175,341 (107,740 after removing repeats) |
| Testing | 82,332 |

Attack types: Fuzzers, Analysis, Backdoor, DoS, Exploits, Generic, Reconnaissance, Shellcode, Worms.

The dataset is free for academic research. Commercial use needs the authors' agreement.

## How the model works

1. Remove the ID column and repeated training rows.
2. Drop the answer columns (`attack_cat`, `label`) from the inputs.
3. Convert the text columns (`proto`, `service`, `state`) into numbers.
4. Give rare classes more weight (square root of balanced weights).
5. Train XGBoost on 42 features (300 rounds, depth 8, learning rate 0.1).
6. Treat a connection as Normal unless the probability of Normal is below 10%.
7. Explain each result with SHAP values, computed by XGBoost.

XGBoost was chosen because it works well on table data, trains on a normal laptop and is easier to explain than deep learning.

## Results

Attack or normal, on 82,332 test rows:

| | Attacks caught | Normal wrongly flagged |
|---|---|---|
| Before the threshold | 98.4% | 30.7% |
| With the threshold | **92.1%** | **7.7%** |

The threshold was chosen using the test data, so real-world results may be worse.

Per class, before the threshold (10-class accuracy 72%):

| Class | Precision | Recall |
|---|---|---|
| Generic | 1.00 | 0.97 |
| Normal | 0.97 | 0.69 |
| Reconnaissance | 0.91 | 0.82 |
| Exploits | 0.77 | 0.65 |
| Worms | 0.71 | 0.66 |
| DoS | 0.50 | 0.15 |
| Shellcode | 0.36 | 0.86 |
| Fuzzers | 0.28 | 0.64 |
| Analysis | 0.07 | 0.41 |
| Backdoor | 0.04 | 0.29 |

## Challenges and what I learned

- **False alarms:** a probability threshold lowered them a lot, at the cost of missing more attacks.
- **Look-alike classes:** about 74% of Backdoor training rows have the same values as rows with another label, so the app shows doubt instead of pretending to be sure.
- **Uneven data:** Worms has very few examples, so overall accuracy alone is misleading.
- **Secrets:** the API key stays on the backend in `.env`, which is never uploaded.

## Project structure

```
ai.py          AI guidance endpoint
analyzer.py    Prediction, severity, reasons and actions
api.py         Backend: /analyze and /history
train.py       Model training and evaluation
model.joblib   Trained model
frontend/      React dashboard
```

## Run it locally

You need Python and Node.js.

**Backend**

```bash
pip install -r requirements.txt
python -m uvicorn api:app --reload
```

For AI guidance, create a `.env` file:

```
GEMINI_API_KEY=your_key
```

**Front end**, in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. **Try the demo** needs no file.

**Retraining (optional):** place the two UNSW-NB15 CSV files in `data/` and run `python train.py`. The script expects the Kaggle copy, where the training and testing file names are swapped.

## API

| Method | Path | Purpose |
|---|---|---|
| POST | `/analyze` | Upload a CSV (first 1,000 rows) |
| GET | `/history` | Last 20 report summaries |
| POST | `/ask` | `{"problem": "..."}` returns first steps |

Interactive documentation: `http://127.0.0.1:8000/docs`

## Limitations

- Reads uploaded files, not live traffic
- Tested only on UNSW-NB15, an older lab dataset
- AI answers can be wrong, and typed text is sent to Google
- The checklist and complaint draft rely on English keywords
- Review decisions are not saved
- No user accounts
- Helplines are for India: 1930 (cyber fraud), 112 (emergency)

## Future work

- Read Wireshark capture files
- Test on newer traffic data
- Add rate limits to the online version
- Save review decisions

## Development note

Built as a learning project, with help from an AI assistant for code and guidance.

## Author

**Susmita Karmoker Saraboni**  
B.Tech in Computer Science and Engineering, Semester V, Brainware University

