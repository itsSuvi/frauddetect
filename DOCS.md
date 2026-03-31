# 🛡️ Next-Gen Fraud Detection Platform (Protagonist)

## 🌟 Overview
Protagonist is a high-end, real-time fraud monitoring system. It uses a **Data-Driven Intelligence Brain** to detect sophisticated financial crimes like money laundering, layering, and account takeovers.

---

## 🧩 System Architecture: "The Three Pillars"

### 1. The Eyes (Next.js 14 Frontend)
- **Real-Time Dashboard**: Continuously polls the backend for new transactions.
- **DNA Visualization**: Renders a unique "Behavioral Fingerprint" for every alert.
- **Forensic Detail View**: Provides investigators with pre- and post-transaction balance data for evidence.

### 2. The Brain (FastAPI Backend Intelligence)
The backend doesn't just store data—it **analyzes** it using rules derived from real-world datasets (PaySim & CreditCard Fraud).

**Key Detection Logic:**
- **Account Wiping**: If an account balance drops to *exactly zero* after a large transfer, it's flagged as potential takeover fraud.
- **Structured Structuring**: Detects math inconsistencies between the requested amount and the actual balance change.
- **High-Value Bursts**: Flags transactions that deviate significantly from average volumetric patterns.
- **Type-Based Filtering**: Prioritizes `TRANSFER` and `CASH_OUT` events, which statistically carry the highest risk.

### 3. The Ledger (Blockchain Integrity Layer)
- Every high-risk detection is hashed using **SHA-256**.
- The result is a `verified_signature_id` that is immutable.
- This creates a tamper-proof audit trail that regulators can use to verify the system's decision-making process.

---

## 🔄 How the Process Works (End-to-End)

1.  **Trigger**: You click **"Simulate Fraud"** in the UI.
2.  **Simulation**: The backend (`/simulate`) generates a synthetic transaction, sometimes intentionally injecting a "Fraud Pattern" (like a zero balance).
3.  **Analysis**: The `detect_fraud` engine runs the new transaction through the Kaggle-derived rules.
4.  **Scoring**: A cumulative Risk Score (0-100) is calculated based on how many dangerous rules are matched.
5.  **DNA Generation**: If risk is high, a "Behavioral DNA" object is created, mapping the specific attack pattern (e.g., "Liquidity Drain").
6.  **Audit**: A blockchain hash is generated for the entire event.
7.  **Delivery**: The frontend updates instantly, showing the new transaction and all its forensic evidence.

---

## 🛠️ Technology Stack
- **Languages**: Python (Logic), TypeScript (UI).
- **Backend Framework**: FastAPI (High-performance API).
- **Design**: Tailwind CSS (Premium Glassmorphism).
- **Intelligence Source**: Kaggle Fraud Datasets (Logic modeling).

---

## 📖 How to Run

### Start the Intelligence Brain (Backend)
```bash
python3 -m uvicorn backend.main:app --port 8000 --reload
```

### Start the Visual Dashboard (Frontend)
```bash
npm run dev
```

### File Reference
- `backend/main.py`: The Fraud Brain (The most important file for logic).
- `src/components/fraud-details-panel.tsx`: The Forensic Investigation UI.
- `src/components/fraud-dna-visualizer.tsx`: The Behavioral Fingerprint renderer.
- `src/hooks/useTransactions.ts`: The real-time data bridge.
