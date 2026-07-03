from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.db import get_db
from models.cart import Cart
from models.cart_item import CartItem
from models.product import Product

router = APIRouter(prefix="/cart", tags=["Cart"])
@router.post("/add")
async def add_to_cart(
    user_id: int,
    product_id: int,
    quantity: int,
    db: AsyncSession = Depends(get_db)
):
    # check product
    result = await db.execute(
        select(Product).where(Product.id == product_id)
    )
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(404, "Product not found")

    # check cart
    result = await db.execute(
        select(Cart).where(Cart.user_id == user_id)
    )
    cart = result.scalar_one_or_none()

    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        await db.commit()
        await db.refresh(cart)

    cart_item = CartItem(
        cart_id=cart.id,
        product_id=product_id,
        quantity=quantity
    )

    db.add(cart_item)
    await db.commit()

    return {"message": "Added to cart"}

@router.get("/{user_id}")
async def get_cart(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Cart).where(Cart.user_id == user_id)
    )
    cart = result.scalar_one_or_none()

    if not cart:
        return []

    result = await db.execute(
        select(CartItem).where(CartItem.cart_id == cart.id)
    )

    items = result.scalars().all()

    return items