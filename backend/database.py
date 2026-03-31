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
    dataset_match = Column(String)  # "PaySim Dataset" / "Rule Engine" / None
    
def init_db():
    Base.metadata.create_all(bind=engine)
