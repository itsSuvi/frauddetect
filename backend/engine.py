import hashlib
import random
import csv
import os
from typing import List, Tuple, Optional, Dict
from models import TransactionCreate, TransactionResponse, FraudDNA
from dna_engine import generate_dna, dna_to_hex


# ─── Dataset Matcher (PaySim Cross-Reference) ────────────────────────────────

class DatasetMatcher:
    """
    Loads the PaySim reference dataset at startup and cross-references
    incoming transactions against known fraud/non-fraud patterns.
    """

    def __init__(self, csv_path: str):
        self.records: List[Dict] = []
        self._load(csv_path)

    def _load(self, csv_path: str):
        if not os.path.exists(csv_path):
            print(f"[WARN] Dataset not found at {csv_path}. Matcher disabled.")
            return
        with open(csv_path, "r") as f:
            reader = csv.DictReader(f)
            for row in reader:
                self.records.append({
                    "type": row["type"],
                    "amount": float(row["amount"]),
                    "oldbalanceOrg": float(row["oldbalanceOrg"]),
                    "newbalanceOrig": float(row["newbalanceOrig"]),
                    "oldbalanceDest": float(row["oldbalanceDest"]),
                    "newbalanceDest": float(row["newbalanceDest"]),
                    "isFraud": int(row["isFraud"]),
                })
        print(f"[DatasetMatcher] Loaded {len(self.records)} reference rows.")

    def find_closest_match(self, tx: TransactionCreate) -> Optional[Dict]:
        """
        Finds the closest match in the dataset using a weighted similarity
        score across amount, type, and balance pattern.
        Returns the best-matching row dict (with 'similarity' key) or None.
        """
        if not self.records:
            return None

        best_match = None
        best_score = 0.0

        for row in self.records:
            score = 0.0

            # 1. Type match (20%)
            if tx.type and tx.type.upper() == row["type"].upper():
                score += 0.20

            # 2. Amount match (40%) — within 5% tolerance
            if row["amount"] > 0:
                amount_diff = abs(tx.amount - row["amount"]) / row["amount"]
                if amount_diff <= 0.05:
                    score += 0.40 * (1.0 - amount_diff / 0.05)

            # 3. Balance pattern match (40%) — ratio similarity
            if row["oldbalanceOrg"] > 0 and tx.oldbalanceOrg > 0:
                orig_ratio_dataset = row["newbalanceOrig"] / row["oldbalanceOrg"]
                orig_ratio_tx = tx.newbalanceOrig / tx.oldbalanceOrg
                ratio_diff = abs(orig_ratio_dataset - orig_ratio_tx)
                if ratio_diff <= 0.1:
                    score += 0.40 * (1.0 - ratio_diff / 0.1)
            elif row["oldbalanceOrg"] == 0 and tx.oldbalanceOrg == 0:
                # Both zero — structural match
                score += 0.20

            if score > best_score:
                best_score = score
                best_match = {**row, "similarity": round(score, 4)}

        if best_match and best_score >= 0.75:
            return best_match
        return None


# ─── Singleton Matcher Instance ───────────────────────────────────────────────

_DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
_CSV_PATH = os.path.join(_DATA_DIR, "paysim_reference.csv")
dataset_matcher = DatasetMatcher(_CSV_PATH)


# ─── Core Intelligence Engine ─────────────────────────────────────────────────

def generate_blockchain_hash(tx_data: str) -> str:
    """Simulates a secure blockchain audit trail."""
    return hashlib.sha256(tx_data.encode()).hexdigest()

def process_transaction(tx: TransactionCreate, tx_id: str, timestamp: str) -> TransactionResponse:
    """
    Core Intelligence Engine.
    LAYER 1: Cross-reference against PaySim dataset.
    LAYER 2: Rule-based heuristic engine (fallback).
    """
    risk_score = 0
    flag_reasons = []
    dna_pattern = None
    dna_features = []
    dataset_match_source = None  # "dataset" or "rule_engine"

    # ━━━ LAYER 1: Dataset Cross-Reference ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    match = dataset_matcher.find_closest_match(tx)

    dataset_similarity = 0.0

    if match:
        similarity = match["similarity"]
        dataset_similarity = similarity
        is_fraud = match["isFraud"] == 1
        dataset_match_source = "PaySim Dataset"

        if is_fraud:
            risk_score = max(85, int(similarity * 100))
            flag_reasons.append(f"Dataset Match: {similarity*100:.0f}% similarity to known fraud pattern (PaySim)")
            flag_reasons.append(f"Matched Amount: ${match['amount']:,.2f} | Type: {match['type']}")
            dna_pattern = "Dataset Fraud Fingerprint"
            dna_features.append("PaySim cross-reference hit")
            dna_features.append(f"Similarity: {similarity*100:.0f}%")
        else:
            risk_score = max(0, int((1.0 - similarity) * 30))
            flag_reasons.append(f"Dataset Match: Pattern matches known LEGITIMATE transaction (PaySim)")
            dataset_match_source = "PaySim Dataset (Cleared)"

    # ━━━ LAYER 2: Rule Engine (secondary / fallback) ━━━━━━━━━━━━━━━━━━━━━━━━
    if not match:
        dataset_match_source = "Rule Engine"

    # Rule: Account Wipe (High Risk)
    if tx.newbalanceOrig == 0 and tx.oldbalanceOrg > 5000:
        risk_score += 60
        flag_reasons.append("Critical: Liquidity depletion detected (Account Wiping)")
        if not dna_pattern:
            dna_pattern = "Liquidity Drain Pattern"
        dna_features.append("Full balance removal")

    # Rule: High Volume Anomaly
    if tx.amount > 90000:
        risk_score += 30
        flag_reasons.append("High Volume: Transaction exceeds standard threshold")
        if not dna_pattern:
            dna_pattern = "Value Anomaly"
        dna_features.append("Outlier volume")

    # Rule: Mathematical Inconsistency
    actual_diff = abs((tx.oldbalanceOrg - tx.amount) - tx.newbalanceOrig)
    if actual_diff > 1.0:
        risk_score += 40
        flag_reasons.append("Mathematical Anomaly: Reported balance does not match transaction amount")
        if not dna_pattern:
            dna_pattern = "Structured Structuring"
        dna_features.append("Balance discrepancy")

    # Rule: New/Burner Account
    if tx.oldbalanceDest == 0:
        risk_score += 15
        flag_reasons.append("Network Risk: Receiving account has no prior history")
        dna_features.append("New/Burner entity")

    # Final Classification
    status = "Normal"
    explanation = "Transaction behavior consistent with normal patterns."
    action = "None."

    if risk_score >= 80:
        status = "Fraud"
        explanation = "High Probability: Behavioral signature matches automated theft patterns."
        action = "Initiate instant freeze and notify security cluster."
    elif risk_score >= 45:
        status = "Suspicious"
        explanation = "Anomaly Detected: Pattern indicates structural manipulation."
        action = "Flag for manual audit by compliance officer."

    risk_score = min(100, risk_score)

    # Generate 8-Byte Behavioral DNA
    dna_bytes = generate_dna(
        amount=tx.amount,
        old_balance=tx.oldbalanceOrg,
        new_balance=tx.newbalanceOrig,
        tx_type=tx.type or "TRANSFER",
        risk_score=risk_score,
        num_flag_reasons=len(flag_reasons),
        dataset_similarity=dataset_similarity,
        timestamp=timestamp
    )
    dna_hex_str = dna_to_hex(dna_bytes)

    # Generate DNA Pattern & Hash
    final_dna = None
    sig_id = None
    if risk_score >= 45 or dna_pattern:
        pattern = dna_pattern or "Anomalous Flow"
        hash_data = f"{tx_id}-{tx.amount}-{pattern}"
        sig_id = generate_blockchain_hash(hash_data)

        final_dna = FraudDNA(
            pattern=pattern,
            dna_pattern_name=None, # Will be set by main.py
            dna_hex=dna_hex_str,
            bytes=dna_bytes,
            score=float(risk_score),
            features=list(set(dna_features + ["Blockchain verified"])),
            hash=sig_id
        )

    return TransactionResponse(
        id=tx_id,
        amount=tx.amount,
        sender=tx.sender,
        senderAccount=tx.senderAccount,
        receiver=tx.receiver,
        receiverAccount=tx.receiverAccount,
        type=tx.type,
        oldbalanceOrg=tx.oldbalanceOrg,
        newbalanceOrig=tx.newbalanceOrig,
        oldbalanceDest=tx.oldbalanceDest,
        newbalanceDest=tx.newbalanceDest,
        riskScore=risk_score,
        status=status,
        timestamp=timestamp,
        category="Transfer",
        flagReasons=flag_reasons,
        aiExplanation=explanation,
        suggestedAction=action,
        fraudDNA=final_dna,
        verified_signature_id=sig_id,
        datasetMatch=dataset_match_source
    )
