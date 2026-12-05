from sqlalchemy import Column, Integer, String
from database import Base

class Plant(Base):
    __tablename__ = "plant"

    id = Column(Integer, primary_key=True, index=True)
    genus = Column(String, nullable=False)
    species = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False)

