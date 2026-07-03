from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database.db import get_db
from models.payment import Payment

router = APIRouter(prefix="/payment", tags=["Payment"])

@router.post("/")
async def make_payment(
    order_id: int,
    amount: float,
    payment_method: str,
    db: AsyncSession = Depends(get_db)
):
    payment = Payment(
        order_id=order_id,
        amount=amount,
        payment_method=payment_method,
        payment_status="success"
    )

    db.add(payment)
    await db.commit()

    return {"message": "Payment success"}