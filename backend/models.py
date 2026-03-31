from pydantic import BaseModel
from typing import List, Optional

class FraudDNA(BaseModel):
    pattern: str
    score: float
    features: List[str]
    hash: str

class TransactionBase(BaseModel):
    amount: float
    sender: str
    senderAccount: str
    receiver: str
    receiverAccount: str
    type: Optional[str] = "TRANSFER"
    oldbalanceOrg: Optional[float] = 0.0
    newbalanceOrig: Optional[float] = 0.0
    oldbalanceDest: Optional[float] = 0.0
    newbalanceDest: Optional[float] = 0.0

class TransactionCreate(TransactionBase):
    pass

class TransactionResponse(TransactionBase):
    id: str
    riskScore: int
    status: str
    timestamp: str
    category: str
    flagReasons: List[str]
    aiExplanation: str
    suggestedAction: str
    fraudDNA: Optional[FraudDNA] = None
    verified_signature_id: Optional[str] = None
    datasetMatch: Optional[str] = None  # "PaySim Dataset" / "Rule Engine" / None

    class Config:
        from_attributes = True
