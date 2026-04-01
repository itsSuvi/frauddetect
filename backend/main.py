from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
import random
from datetime import datetime
import json
import hashlib
from sqlalchemy.orm import Session
from typing import List

from database import SessionLocal, init_db, DBTransaction, DBDNARegistry, DBAuditChain
from models import TransactionCreate, TransactionResponse, FraudDNA
from engine import process_transaction
from dna_engine import find_matching_pattern, auto_name_pattern, hex_to_dna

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
            dna_pattern_name=db_tx.dna_pattern_name,
            dna_hex=db_tx.dna_hex,
            bytes=hex_to_dna(db_tx.dna_hex) if db_tx.dna_hex else [],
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

@app.get("/transactions/graph-data")
async def get_graph_data(db: Session = Depends(get_db)):
    """Returns nodes and links for the interactive network graph."""
    txs = db.query(DBTransaction).order_by(DBTransaction.timestamp.desc()).limit(150).all()
    
    def get_indian_location(account_id: str):
        # Deterministic assignment based on account hash
        hash_val = sum(ord(c) for c in account_id)
        # Cities array and rough cartesian locations relative to (0,0) center in a typical graph
        cities = [
            {"city": "New Delhi", "cx": -20, "cy": -120},
            {"city": "Mumbai", "cx": -80, "cy": 20},
            {"city": "Bengaluru", "cx": -30, "cy": 120},
            {"city": "Chennai", "cx": 10, "cy": 130},
            {"city": "Kolkata", "cx": 90, "cy": -40},
            {"city": "Hyderabad", "cx": 0, "cy": 60},
            {"city": "Ahmedabad", "cx": -70, "cy": -30},
            {"city": "Pune", "cx": -60, "cy": 30}
        ]
        base = cities[hash_val % len(cities)]
        jitter_x = (hash_val % 40) - 20
        jitter_y = ((hash_val // 2) % 40) - 20
        return {"city": base["city"], "cx": base["cx"] + jitter_x, "cy": base["cy"] + jitter_y}

    nodes_dict = {}
    links = []
    
    for tx in txs:
        # Assign risk level
        risk = "SAFE"
        if tx.status == "Fraud":
            risk = "CRITICAL"
        elif tx.status == "Suspicious":
            risk = "WARNING"
            
        # Add Sender Node
        if tx.senderAccount not in nodes_dict:
            loc = get_indian_location(tx.senderAccount)
            nodes_dict[tx.senderAccount] = {"id": tx.senderAccount, "label": tx.sender, "risk_level": risk, "city": loc["city"], "cx": loc["cx"], "cy": loc["cy"]}
        else:
            if risk == "CRITICAL":
                nodes_dict[tx.senderAccount]["risk_level"] = "CRITICAL"
            elif risk == "WARNING" and nodes_dict[tx.senderAccount]["risk_level"] != "CRITICAL":
                nodes_dict[tx.senderAccount]["risk_level"] = "WARNING"
                
        # Add Receiver Node
        if tx.receiverAccount not in nodes_dict:
            loc = get_indian_location(tx.receiverAccount)
            nodes_dict[tx.receiverAccount] = {"id": tx.receiverAccount, "label": tx.receiver, "risk_level": risk, "city": loc["city"], "cx": loc["cx"], "cy": loc["cy"]}
        else:
            if risk == "CRITICAL":
                nodes_dict[tx.receiverAccount]["risk_level"] = "CRITICAL"
            elif risk == "WARNING" and nodes_dict[tx.receiverAccount]["risk_level"] != "CRITICAL":
                nodes_dict[tx.receiverAccount]["risk_level"] = "WARNING"
                
        # Add Link
        links.append({
            "source": tx.senderAccount,
            "target": tx.receiverAccount,
            "is_fraud": tx.status == "Fraud",
            "amount": tx.amount,
            "tx_id": tx.id
        })
        
    return {"nodes": list(nodes_dict.values()), "links": links}

@app.post("/transaction", response_model=TransactionResponse)
async def create_manual_transaction(tx_in: TransactionCreate, db: Session = Depends(get_db)):
    tx_id = f"TXN-{random.randint(100000, 999999)}"
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Process through Rule Engine
    analysis = process_transaction(tx_in, tx_id, now)
    
    # --- DNA Registry Logic ---
    if analysis.fraudDNA:
        registry_db_items = db.query(DBDNARegistry).all()
        registry_dicts = [
            {"id": item.id, "dna_hex": item.dna_hex, "pattern_name": item.pattern_name}
            for item in registry_db_items
        ]
        
        match = find_matching_pattern(analysis.fraudDNA.bytes, registry_dicts)
        
        if match:
            # Existing Pattern
            db_item = db.query(DBDNARegistry).filter(DBDNARegistry.id == match["id"]).first()
            if db_item:
                db_item.occurrence_count += 1
                db_item.last_seen = now
                new_count = db_item.occurrence_count
                db_item.avg_amount = ((db_item.avg_amount * (new_count - 1)) + analysis.amount) / new_count
                analysis.fraudDNA.dna_pattern_name = db_item.pattern_name
        else:
            # New Pattern
            pattern_count = len(registry_db_items)
            new_name = auto_name_pattern(analysis.fraudDNA.bytes, pattern_count)
            
            new_pattern = DBDNARegistry(
                dna_hex=analysis.fraudDNA.dna_hex,
                pattern_name=new_name,
                occurrence_count=1,
                first_seen=now,
                last_seen=now,
                avg_amount=analysis.amount,
                dominant_type=analysis.type
            )
            db.add(new_pattern)
            analysis.fraudDNA.dna_pattern_name = new_name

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
        dataset_match=analysis.datasetMatch,
        dna_hex=analysis.fraudDNA.dna_hex if analysis.fraudDNA else None,
        dna_pattern_name=analysis.fraudDNA.dna_pattern_name if analysis.fraudDNA else None
    )
    
    db.add(db_tx)
    db.commit()
    
    # --- Tamper-Proof Blockchain Audit Logging ---
    last_block = db.query(DBAuditChain).order_by(DBAuditChain.id.desc()).first()
    previous_hash = last_block.current_hash if last_block else "0" * 64
    
    dna_code = analysis.fraudDNA.dna_hex if analysis.fraudDNA else "NONE"
    
    # Cryptographic Fingerprint string
    data_string = f"{analysis.id}|{dna_code}|{analysis.riskScore}|{now}|{previous_hash}"
    current_hash = hashlib.sha256(data_string.encode('utf-8')).hexdigest()
    
    audit_block = DBAuditChain(
        transaction_id=analysis.id,
        dna_code=dna_code,
        risk_score=analysis.riskScore,
        current_hash=current_hash,
        previous_hash=previous_hash,
        timestamp=now
    )
    db.add(audit_block)
    db.commit()
    
    return analysis

@app.get("/audit/chain")
async def get_audit_chain(db: Session = Depends(get_db)):
    """Fetch the full blockchain audit log."""
    blocks = db.query(DBAuditChain).order_by(DBAuditChain.id.desc()).limit(100).all()
    return blocks

@app.get("/audit/verify")
async def verify_audit_chain(db: Session = Depends(get_db)):
    """Verify cryptographic integrity of the entire audit chain."""
    blocks = db.query(DBAuditChain).order_by(DBAuditChain.id.asc()).all()
    
    for i, block in enumerate(blocks):
        # Genesis block has '0'*64 as previous_hash
        expected_prev = "0" * 64 if i == 0 else blocks[i-1].current_hash
        
        if block.previous_hash != expected_prev:
            return {"status": "Tampered", "message": f"Chain broken at Block {block.id} (Invalid previous hash link)", "block_id": block.id}
            
        data_string = f"{block.transaction_id}|{block.dna_code}|{block.risk_score}|{block.timestamp}|{block.previous_hash}"
        recalculated_hash = hashlib.sha256(data_string.encode('utf-8')).hexdigest()
        
        if block.current_hash != recalculated_hash:
            return {"status": "Tampered", "message": f"Data manipulation detected at Block {block.id} (Hash mismatch)", "block_id": block.id}
            
    return {"status": "Verified", "message": "Chain Integrity Verified: 100% Immutable and Forensic", "block_count": len(blocks)}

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
