from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.db import get_db
from models.cart import Cart
from models.cart_item import CartItem
from models.product import Product
from models.order import Order

router = APIRouter(prefix="/order", tags=["Order"])

@router.post("/checkout")
async def checkout(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Cart).where(Cart.user_id == user_id)
    )
    cart = result.scalar_one_or_none()

    if not cart:
        raise HTTPException(404, "Cart empty")

    result = await db.execute(
        select(CartItem).where(CartItem.cart_id == cart.id)
    )

    items = result.scalars().all()

    total = 0

    for item in items:
        result = await db.execute(
            select(Product).where(Product.id == item.product_id)
        )
        product = result.scalar_one()
        total += product.price * item.quantity

    order = Order(
        user_id=user_id,
        total_amount=total
    )

    db.add(order)
    await db.commit()
    await db.refresh(order)

    return {
        "message": "Order created",
        "order_id": order.id,
        "total": total
    }