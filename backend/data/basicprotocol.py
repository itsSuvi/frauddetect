import pandas as pd
import random
from datetime import datetime, timedelta
from collections import defaultdict

# ==========================================
# 🇮🇳 UPDATED PROTOCOLS & LIMITS
# ==========================================
PROTOCOLS = {
    "UPI": {"min": 1, "max": 100000},
    "IMPS": {"min": 1, "max": 500000},
    "NEFT": {"min": 1, "max": 1000000},
    "RTGS": {"min": 200000, "max": 10000000}
}

DAILY_COUNT_LIMIT = 20        # Max 20 transactions per day
MONTHLY_AMOUNT_LIMIT = 2000000 # Max 20 Lakhs per month
NUM_ACCOUNTS = 100
NUM_TRANSACTIONS = 2000

def generate_dataset():
    # 1. Initialize State
    ledger = {f"ACC{str(i).zfill(4)}": round(random.uniform(50000, 5000000), 2) for i in range(NUM_ACCOUNTS)}
    
    # Trackers for Velocity Rules
    daily_tracker = defaultdict(list)    # {acc_id: [timestamp1, timestamp2]}
    monthly_tracker = defaultdict(float) # {acc_id: total_amount_this_month}
    
    transactions = []
    current_time = datetime.now() - timedelta(days=30)

    for _ in range(NUM_TRANSACTIONS):
        current_time += timedelta(minutes=random.randint(5, 30))
        sender = random.choice(list(ledger.keys()))
        receiver = random.choice(list(ledger.keys()))
        while sender == receiver: receiver = random.choice(list(ledger.keys()))

        # --- RULE 1: CLEAN UP DAILY TRACKER ---
        # Remove timestamps older than 24 hours from current_time
        daily_tracker[sender] = [t for t in daily_tracker[sender] if t > current_time - timedelta(days=1)]
        
        # --- RULE 2: CHECK DAILY VELOCITY ---
        tx_count_today = len(daily_tracker[sender])
        
        # --- RULE 3: CHECK MONTHLY AGGREGATE ---
        amt_this_month = monthly_tracker[sender]

        # Select Transaction Details
        txn_type = random.choice(list(PROTOCOLS.keys()))
        amount = round(random.uniform(PROTOCOLS[txn_type]['min'], PROTOCOLS[txn_type]['max'] * 0.2), 2)

        # PREVENT NEGATIVE BALANCE
        if amount > ledger[sender]:
            continue

        # --- FRAUD LOGIC (THE BRAIN) ---
        is_fraud = 0
        fraud_type = "NONE"

        if tx_count_today >= DAILY_COUNT_LIMIT:
            is_fraud = 1
            fraud_type = "VELOCITY_LIMIT_EXCEEDED"
        elif amt_this_month + amount > MONTHLY_AMOUNT_LIMIT:
            is_fraud = 1
            fraud_type = "MONTHLY_QUOTA_EXCEEDED"
        elif amount == ledger[sender]:
            is_fraud = 1
            fraud_type = "ACCOUNT_WIPE"

        # EXECUTE TRANSACTION (ONLY IF NOT FRAUD OR FOR SIMULATION PURPOSES)
        # Note: In a real bank, fraud blocks the TX. In a dataset, we record it to show the detector works.
        old_balance_org = ledger[sender]
        new_balance_org = round(old_balance_org - amount, 2)
        ledger[sender] = new_balance_org
        
        old_balance_dest = ledger[receiver]
        new_balance_dest = round(old_balance_dest + amount, 2)
        ledger[receiver] = new_balance_dest

        # UPDATE TRACKERS
        daily_tracker[sender].append(current_time)
        monthly_tracker[sender] += amount

        transactions.append({
            "timestamp": current_time,
            "sender": sender,
            "receiver": receiver,
            "type": txn_type,
            "amount": amount,
            "oldbalanceOrg": old_balance_org,
            "newbalanceOrig": new_balance_org,
            "oldbalanceDest": old_balance_dest,
            "newbalanceDest": new_balance_dest,
            "isFraud": is_fraud,
            "fraudDNA": fraud_type
        })

    df = pd.DataFrame(transactions)
    df.to_csv("bank_standard_dataset.csv", index=False)
    print("✅ Dataset generated with Daily/Monthly constraints.")