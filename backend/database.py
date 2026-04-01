from sqlalchemy import create_engine, Column, String, Float, Integer, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import datetime
import os

# Database Path
DB_URL = "sqlite:///./fraud_system.db"

engine = create_engine(DB_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class DBTransaction(Base):
    __tablename__ = "transactions"

    id = Column(String, primary_key=True, index=True)
    amount = Column(Float)
    sender = Column(String)
    senderAccount = Column(String)
    receiver = Column(String)
    receiverAccount = Column(String)
    riskScore = Column(Integer)
    status = Column(String) # Normal, Suspicious, Fraud
    timestamp = Column(String)
    category = Column(String)
    flagReasons = Column(Text) # Stored as JSON string
    aiExplanation = Column(Text)
    suggestedAction = Column(Text)
    
    # PaySim Data Fields
    tx_type = Column(String) # TRANSFER, CASH_OUT, etc.
    oldbalanceOrg = Column(Float)
    newbalanceOrig = Column(Float)
    oldbalanceDest = Column(Float)
    newbalanceDest = Column(Float)
    
    # Audit & Security
    verified_signature_id = Column(String)
    fraud_dna_pattern = Column(String)
    fraud_dna_features = Column(Text) # Stored as comma-separated
    dataset_match = Column(String)
    
    # 8-Byte Behavioral DNA
    dna_hex = Column(String)          # e.g., "a0ff3220c0b4dc60"
    dna_pattern_name = Column(String) # e.g., "Liquidity Drain Wipe #001"


class DBDNARegistry(Base):
    """
    Fraud DNA Pattern Registry — the AI's behavioral memory.
    Stores unique fraud species discovered by the system.
    """
    __tablename__ = "fraud_dna_registry"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    dna_hex = Column(String, unique=True, index=True)  # The representative DNA hex
    pattern_name = Column(String)             # Auto-generated or manual name
    occurrence_count = Column(Integer, default=1)
    first_seen = Column(String)
    last_seen = Column(String)
    avg_amount = Column(Float, default=0.0)
    dominant_type = Column(String)            # Most common transaction type for this pattern


class DBAuditChain(Base):
    """
    Tamper-Proof Audit Blockchain Table.
    Each block is cryptographically linked to the previous block via SHA-256.
    """
    __tablename__ = "audit_chain"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_id = Column(String, index=True)
    dna_code = Column(String)
    risk_score = Column(Float)
    current_hash = Column(String, unique=True)
    previous_hash = Column(String)
    timestamp = Column(String)

    
def init_db():
    Base.metadata.create_all(bind=engine)
