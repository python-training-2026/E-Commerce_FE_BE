from sqlalchemy import Column, Integer, Float, String, ForeignKey
from database.db import Base


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("user.id"))
    total_amount = Column(Float)
    status = Column(String, default="pending")