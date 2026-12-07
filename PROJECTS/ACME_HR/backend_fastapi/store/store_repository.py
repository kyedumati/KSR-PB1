from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from connection import Base, engine, session
from models.store_model import (
    AddCartItemRequest,
    CartCreatedResponse,
    CartLineResponse,
    CartResponse,
    OrderLineResponse,
    OrderResponse,
    RemoveCartItemRequest,
)
from models.store_orm import Cart, CartItem, Order, OrderItem, Product

SEED_PRODUCTS = [
    {"id": 1, "name": "iPhone 15", "category": "Electronics", "brand": "Apple", "price": 79999, "stock": 4, "rating": 4.7, "image": "iphone_15.avif"},
    {"id": 2, "name": "AirPods", "category": "Electronics", "brand": "Apple", "price": 13999, "stock": 2, "rating": 4.5, "image": "airpods.avif"},
    {"id": 3, "name": "Denim jacket", "category": "Clothing", "brand": "Levi's", "price": 3499, "stock": 6, "rating": 4.2, "image": "denim.avif"},
    {"id": 4, "name": "Wings of Fire", "category": "Books", "brand": "Universities Press", "price": 399, "stock": 5, "rating": 4.9, "image": "wings_of_fire.avif"},
    {"id": 5, "name": "Cricket bat", "category": "Sports", "brand": "SS", "price": 2499, "stock": 0, "rating": 4.6, "image": "cricket_bat.jpg"},
]


def prepare_store():
    Base.metadata.create_all(
        engine,
        tables=[
            Product.__table__,
            Cart.__table__,
            CartItem.__table__,
            Order.__table__,
            OrderItem.__table__,
        ],
    )
    db = session()
    try:
        product_count = db.scalar(select(func.count()).select_from(Product))
        if product_count == 0:
            for row in SEED_PRODUCTS:
                db.add(Product(**row))
            db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


class StoreRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_products(self):
        return list(self.db.scalars(select(Product).order_by(Product.id)))

    def get_product(self, product_id: int):
        product = self.db.get(Product, product_id) # select * from products where id = product_id
        if product is None:
            raise HTTPException(status_code=404, detail="Product not found")
        return product

    def create_cart(self):
        cart = Cart(status="open")
        self.db.add(cart)
        self.db.commit()
        self.db.refresh(cart)
        return CartCreatedResponse(id=cart.id, status=cart.status)

    def get_cart(self, cart_id: int):
        cart = self._open_or_existing_cart(cart_id)
        lines = []
        total = 0
        for item in cart.items:
            line_total = item.quantity * item.product.price
            total += line_total
            lines.append(CartLineResponse(
                product_id=item.product_id,
                name=item.product.name,
                image=item.product.image,
                price=item.product.price,
                quantity=item.quantity,
                line_total=line_total,
            ))
        return CartResponse(id=cart.id, status=cart.status, items=lines, total=total)

    def add_cart_item(self, body: AddCartItemRequest):
        if body.quantity < 1:
            raise HTTPException(status_code=400, detail="Quantity must be at least 1")
        cart = self._require_open_cart(body.cart_id)
        product = self.get_product(body.product_id)
        item = self._find_cart_item(cart.id, product.id)
        new_quantity = body.quantity if item is None else item.quantity + body.quantity
        if new_quantity > product.stock:
            raise HTTPException(status_code=400, detail="Quantity is above stock")
        if item is None:
            self.db.add(CartItem(cart_id=cart.id, product_id=product.id, quantity=new_quantity))
        else:
            item.quantity = new_quantity
        self.db.commit()
        return self.get_cart(cart.id)

    def remove_cart_item(self, body: RemoveCartItemRequest):
        cart = self._require_open_cart(body.cart_id)
        item = self._find_cart_item(cart.id, body.product_id)
        if item is None:
            raise HTTPException(status_code=404, detail="Cart item not found")
        self.db.delete(item)
        self.db.commit()
        return self.get_cart(cart.id)

    def place_order(self, cart_id: int):
        cart = self._require_open_cart(cart_id)
        if len(cart.items) == 0:
            raise HTTPException(status_code=400, detail="Cart is empty")
        for item in cart.items:
            if item.quantity > item.product.stock:
                raise HTTPException(status_code=400, detail="Quantity is above stock")

        order = Order(cart_id=cart.id, total=0)
        self.db.add(order)
        self.db.flush()
        total = 0
        for item in list(cart.items):
            total += item.quantity * item.product.price
            self.db.add(OrderItem(
                order_id=order.id,
                product_id=item.product_id,
                quantity=item.quantity,
                unit_price=item.product.price,
            ))
            item.product.stock -= item.quantity
        order.total = total
        cart.status = "checked_out"
        self.db.commit()
        return self.get_order(order.id)

    def get_order(self, order_id: int):
        order = self.db.get(Order, order_id)
        if order is None:
            raise HTTPException(status_code=404, detail="Order not found")
        lines = []
        for item in order.items:
            lines.append(OrderLineResponse(
                product_id=item.product_id,
                name=item.product.name,
                quantity=item.quantity,
                unit_price=item.unit_price,
                line_total=item.quantity * item.unit_price,
            ))
        return OrderResponse(id=order.id, cart_id=order.cart_id, total=order.total, items=lines)

    def _open_or_existing_cart(self, cart_id: int):
        cart = self.db.get(Cart, cart_id)
        if cart is None:
            raise HTTPException(status_code=404, detail="Cart not found")
        return cart

    def _require_open_cart(self, cart_id: int):
        cart = self._open_or_existing_cart(cart_id)
        if cart.status != "open":
            raise HTTPException(status_code=400, detail="Cart is already checked out")
        return cart

    def _find_cart_item(self, cart_id: int, product_id: int):
        return self.db.scalars(
            select(CartItem).where(CartItem.cart_id == cart_id, CartItem.product_id == product_id)
        ).first()
