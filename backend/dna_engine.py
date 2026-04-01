"""
Fraud DNA Fingerprint Intelligence Engine
==========================================
Converts every transaction into an 8-byte behavioral DNA signature.
Each byte (0-255) represents a specific behavioral signal intensity.

DNA Structure:
  [b1] Amount Intensity     - normalized transaction amount
  [b2] Balance Drop Ratio   - how much balance was drained (255 = full wipe)
  [b3] Velocity Signal      - rapid/clustered transaction indicator
  [b4] Time Anomaly         - off-hours transaction flag
  [b5] Protocol Risk        - UPI/IMPS/CASH_OUT risk weighting
  [b6] Dataset Similarity   - PaySim match score mapped to byte
  [b7] Rule Triggers        - number of rule engine flags normalized
  [b8] Risk Score           - final risk score mapped 0-255
"""

import math
from typing import List, Optional, Tuple
from datetime import datetime


# ─── Byte Labels (for visualization) ─────────────────────────────────────────
DNA_LABELS = [
    "Amount",
    "Balance Drop",
    "Velocity",
    "Time Risk",
    "Protocol",
    "Dataset Match",
    "Rule Triggers",
    "Risk Level",
]


def _clamp_byte(value: float) -> int:
    """Clamps a float value to an integer in range [0, 255]."""
    return max(0, min(255, int(value)))


def generate_dna(
    amount: float,
    old_balance: float,
    new_balance: float,
    tx_type: str,
    risk_score: int,
    num_flag_reasons: int,
    dataset_similarity: float,  # 0.0 to 1.0
    timestamp: str,
) -> List[int]:
    """
    Generates an 8-byte behavioral DNA signature from transaction features.
    All values are derived from REAL features — never random.
    """

    # ── b1: Amount Intensity (log-scale, $100 = ~50, $100K = ~255) ────────
    if amount > 0:
        b1 = _clamp_byte(math.log10(amount) * 51)  # log10(100000) * 51 ≈ 255
    else:
        b1 = 0

    # ── b2: Balance Drop Ratio (0 = no drop, 255 = full account wipe) ─────
    if old_balance > 0:
        drop_ratio = (old_balance - new_balance) / old_balance
        b2 = _clamp_byte(drop_ratio * 255)
    else:
        b2 = 0

    # ── b3: Velocity Signal (placeholder — future: track txn frequency) ───
    # For now, derive from amount patterns (high amounts + wipe = fast drain)
    if old_balance > 0 and new_balance == 0 and amount > 5000:
        b3 = 200  # Rapid drain pattern
    elif amount > 50000:
        b3 = 150  # High-value burst
    elif amount > 10000:
        b3 = 80
    else:
        b3 = _clamp_byte(amount / 500 * 10)  # Low baseline

    # ── b4: Time Anomaly (night transactions = higher risk) ───────────────
    try:
        hour = datetime.strptime(timestamp, "%Y-%m-%d %H:%M:%S").hour
    except (ValueError, TypeError):
        hour = 12  # Safe default
    if 0 <= hour < 6:
        b4 = 220  # Late night = high anomaly
    elif 22 <= hour or hour < 8:
        b4 = 140  # Off-hours = medium
    else:
        b4 = 30   # Business hours = low

    # ── b5: Protocol Risk (transaction type weighting) ────────────────────
    protocol_map = {
        "CASH_OUT": 240,    # Highest risk protocol
        "TRANSFER": 160,    # Medium-high
        "IMPS": 120,        # Medium
        "UPI": 80,          # Lower risk
        "PAYMENT": 40,      # Low risk
        "CASH_IN": 20,      # Lowest
    }
    b5 = protocol_map.get(str(tx_type).upper(), 100)

    # ── b6: Dataset Similarity (PaySim match score → byte) ───────────────
    b6 = _clamp_byte(dataset_similarity * 255)

    # ── b7: Rule Triggers (0 flags = 0, 5+ flags = 255) ──────────────────
    b7 = _clamp_byte(num_flag_reasons * 50)

    # ── b8: Risk Score (0-100 → 0-255) ───────────────────────────────────
    b8 = _clamp_byte(risk_score * 2.55)

    return [b1, b2, b3, b4, b5, b6, b7, b8]


def dna_to_hex(dna: List[int]) -> str:
    """Converts DNA bytes to a hex string for storage (e.g., 'a0ff32...')."""
    return "".join(f"{b:02x}" for b in dna)


def hex_to_dna(hex_str: str) -> List[int]:
    """Converts a stored hex string back to DNA bytes."""
    return [int(hex_str[i:i+2], 16) for i in range(0, len(hex_str), 2)]


def dna_distance(dna1: List[int], dna2: List[int]) -> int:
    """
    Manhattan distance between two DNA signatures.
    Small distance = similar fraud pattern.
    Max possible = 255 * 8 = 2040.
    """
    return sum(abs(a - b) for a, b in zip(dna1, dna2))


def auto_name_pattern(dna: List[int], pattern_count: int) -> str:
    """
    Auto-generates a descriptive pattern name based on dominant DNA bytes.
    """
    dominant = max(range(8), key=lambda i: dna[i])
    
    name_map = {
        0: "High-Value",
        1: "Liquidity Drain",
        2: "Velocity Surge",
        3: "Temporal Anomaly",
        4: "Protocol Exploit",
        5: "Dataset Correlate",
        6: "Multi-Vector",
        7: "Critical Risk",
    }
    
    base = name_map.get(dominant, "Unknown")
    
    # Add secondary signal
    dna_sorted = sorted(range(8), key=lambda i: dna[i], reverse=True)
    secondary = dna_sorted[1] if len(dna_sorted) > 1 else 0
    sec_map = {0: "Burst", 1: "Wipe", 2: "Rapid", 3: "Night", 4: "Protocol", 5: "Known", 6: "Compound", 7: "Severe"}
    
    return f"{base} {sec_map.get(secondary, 'Type')} #{pattern_count + 1:03d}"


# ─── DNA Registry (Pattern Memory) ───────────────────────────────────────────

SIMILARITY_THRESHOLD = 300  # DNA distance below this = same pattern


def find_matching_pattern(dna: List[int], registry: list) -> Optional[dict]:
    """
    Searches the DNA registry for a known pattern within the similarity threshold.
    Returns the matching pattern dict or None if this is a new species.
    """
    best_match = None
    best_distance = float('inf')
    
    for pattern in registry:
        stored_dna = hex_to_dna(pattern["dna_hex"])
        dist = dna_distance(dna, stored_dna)
        if dist < best_distance:
            best_distance = dist
            best_match = pattern
    
    if best_match and best_distance <= SIMILARITY_THRESHOLD:
        return {**best_match, "distance": best_distance}
    
    return None
