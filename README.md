# Cyber Incident Analyzer

A web app that finds likely attacks in network traffic data and gives
first-step guidance for cyber incidents described in plain English.

## Features
- XGBoost model: normal traffic or one of 9 attack types
- Severity, suggested action and SHAP-based reasons
- AI guidance using Google Gemini
- React dashboard with review, export and report history

## Tech stack
Python, XGBoost, FastAPI, SQLite, React, TypeScript, Gemini API

## Run it
Backend:

    pip install -r requirements.txt
    python -m uvicorn api:app

For AI help, create a `.env` file containing `GEMINI_API_KEY=your_key`.

Front end:

    cd frontend
    npm install
    npm run dev

## Results (82,332 test rows)
92.1% of attacks caught, 7.7% of normal traffic wrongly flagged.
The alert threshold was chosen on this test data, so real results may be worse.

## Limitations
- Often confuses Backdoor, Analysis and DoS
- Analyzes uploaded CSV files, not live traffic
- AI answers can be wrong; text typed there is sent to Google

## Dataset
UNSW-NB15, University of New South Wales (academic research use).
