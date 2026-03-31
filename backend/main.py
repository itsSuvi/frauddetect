from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
import random
from datetime import datetime
import json
from sqlalchemy.orm import Session
from typing import List

from database import SessionLocal, init_db, DBTransaction
from models import TransactionCreate, TransactionResponse, FraudDNA
from engine import process_transaction

# Initialize FastAPI
app = FastAPI(title="Fraud Detection Intelligence Brain")

# Initialize SQLite Database
init_db()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def db_to_pydantic(db_tx: DBTransaction) -> TransactionResponse:
    """Converts a Database model to a Pydantic response."""
    dna = None
    if db_tx.fraud_dna_pattern:
        dna = FraudDNA(
            pattern=db_tx.fraud_dna_pattern,
            score=float(db_tx.riskScore),
            features=db_tx.fraud_dna_features.split(",") if db_tx.fraud_dna_features else [],
            hash=db_tx.verified_signature_id or ""
        )
    
    return TransactionResponse(
        id=db_tx.id,
        amount=db_tx.amount,
        sender=db_tx.sender,
        senderAccount=db_tx.senderAccount,
        receiver=db_tx.receiver,
        receiverAccount=db_tx.receiverAccount,
        type=db_tx.tx_type,
        oldbalanceOrg=db_tx.oldbalanceOrg,
        newbalanceOrig=db_tx.newbalanceOrig,
        oldbalanceDest=db_tx.oldbalanceDest,
        newbalanceDest=db_tx.newbalanceDest,
        riskScore=db_tx.riskScore,
        status=db_tx.status,
        timestamp=db_tx.timestamp,
        category=db_tx.category,
        flagReasons=json.loads(db_tx.flagReasons) if db_tx.flagReasons else [],
        aiExplanation=db_tx.aiExplanation,
        suggestedAction=db_tx.suggestedAction,
        fraudDNA=dna,
        verified_signature_id=db_tx.verified_signature_id,
        datasetMatch=db_tx.dataset_match
    )

@app.get("/transactions", response_model=List[TransactionResponse])
async def get_transactions(db: Session = Depends(get_db)):
    txs = db.query(DBTransaction).order_by(DBTransaction.timestamp.desc()).limit(50).all()
    return [db_to_pydantic(tx) for tx in txs]

@app.post("/transaction", response_model=TransactionResponse)
async def create_manual_transaction(tx_in: TransactionCreate, db: Session = Depends(get_db)):
    tx_id = f"TXN-{random.randint(100000, 999999)}"
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Process through Rule Engine
    analysis = process_transaction(tx_in, tx_id, now)
    
    # Save to Database
    db_tx = DBTransaction(
        id=analysis.id,
        amount=analysis.amount,
        sender=analysis.sender,
        senderAccount=analysis.senderAccount,
        receiver=analysis.receiver,
        receiverAccount=analysis.receiverAccount,
        riskScore=analysis.riskScore,
        status=analysis.status,
        timestamp=analysis.timestamp,
        category=analysis.category,
        flagReasons=json.dumps(analysis.flagReasons),
        aiExplanation=analysis.aiExplanation,
        suggestedAction=analysis.suggestedAction,
        tx_type=analysis.type,
        oldbalanceOrg=analysis.oldbalanceOrg,
        newbalanceOrig=analysis.newbalanceOrig,
        oldbalanceDest=analysis.oldbalanceDest,
        newbalanceDest=analysis.newbalanceDest,
        verified_signature_id=analysis.verified_signature_id,
        fraud_dna_pattern=analysis.fraudDNA.pattern if analysis.fraudDNA else None,
        fraud_dna_features=",".join(analysis.fraudDNA.features) if analysis.fraudDNA else None,
        dataset_match=analysis.datasetMatch
    )
    
    db.add(db_tx)
    db.commit()
    return analysis

@app.post("/inject-scenario")
async def inject_test_scenario(db: Session = Depends(get_db)):
    """Injects exactly 2 test transactions: 1 Normal + 1 Fraud-like."""
    results = []
    
    senders = ["Arun Sharma", "Priya Patel", "Vikram Singh", "Neha Gupta", "Raj Malhotra"]
    receivers = ["Amit Kumar", "Sonia Verma", "Karan Mehta", "Pooja Reddy", "Deepak Joshi"]
    types = ["UPI", "IMPS", "TRANSFER"]
    
    # ── Transaction 1: NORMAL (Low Risk) ──────────────────────────────
    normal_amount = random.choice([250, 500, 750, 1200, 1800, 2500])
    normal_old_bal = random.uniform(normal_amount * 3, normal_amount * 10)
    normal_new_bal = round(normal_old_bal - normal_amount, 2)
    
    tx_normal = TransactionCreate(
        amount=normal_amount,
        sender=random.choice(senders),
        senderAccount=f"ACC-{random.randint(2001, 2999)}",
        receiver=random.choice(receivers),
        receiverAccount=f"ACC-{random.randint(3001, 3999)}",
        type=random.choice(types),
        oldbalanceOrg=round(normal_old_bal, 2),
        newbalanceOrig=normal_new_bal,
        oldbalanceDest=random.uniform(1000, 50000),
        newbalanceDest=random.uniform(1000, 50000)
    )
    res1 = await create_manual_transaction(tx_normal, db)
    results.append(res1)
    
    # ── Transaction 2: FRAUD-LIKE (High Risk) ─────────────────────────
    fraud_amount = random.choice([15000, 20000, 35000, 50000, 75000])
    
    tx_fraud = TransactionCreate(
        amount=fraud_amount,
        sender=random.choice(senders),
        senderAccount=f"ACC-{random.randint(4001, 4999)}",
        receiver=random.choice(receivers),
        receiverAccount=f"ACC-{random.randint(5001, 5999)}",
        type=random.choice(["CASH_OUT", "TRANSFER"]),
        oldbalanceOrg=float(fraud_amount),   # Amount = entire balance
        newbalanceOrig=0.0,                  # Account wiped to zero
        oldbalanceDest=0.0,                  # New/burner account
        newbalanceDest=0.0
    )
    res2 = await create_manual_transaction(tx_fraud, db)
    results.append(res2)
    
    return results


@app.post("/simulate-attack")
async def simulate_attack(db: Session = Depends(get_db)):
    """Simulates a rapid sequence of malicious transactions."""
    results = []
    
    # 10 Rapid malicious transactions
    for _ in range(10):
        tx_data = TransactionCreate(
            amount=random.uniform(80000, 200000),
            sender="ATTACKER-NODE-X",
            senderAccount=f"ACC-EVIL-{random.randint(999, 9999)}",
            receiver="MULE-ACCOUNT-Y",
            receiverAccount=f"ACC-MULE-{random.randint(888, 8888)}",
            type="CASH_OUT",
            oldbalanceOrg=200000.0,
            newbalanceOrig=0.0, # Complete drain
            oldbalanceDest=0.0, # New account
            newbalanceDest=0.0
        )
        res = await create_manual_transaction(tx_data, db)
        results.append(res)
        
    return {"message": "Attack Simulation Triggered", "attack_count": len(results), "alerts": results}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
