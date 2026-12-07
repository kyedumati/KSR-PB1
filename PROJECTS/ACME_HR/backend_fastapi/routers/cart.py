from fastapi import APIRouter, Depends

from connection import get_db_connection
from models.store_model import AddCartItemRequest, CartCreatedResponse, CartResponse, RemoveCartItemRequest
from store.store_repository import StoreRepository

router = APIRouter(prefix="/cart", tags=["cart"])


@router.post("/createCart", status_code=201, response_model=CartCreatedResponse)
def create_cart(conn=Depends(get_db_connection)):
    return StoreRepository(conn).create_cart()


@router.get("/getCart/{cart_id}", response_model=CartResponse)
def get_cart(cart_id: int, conn=Depends(get_db_connection)):
    return StoreRepository(conn).get_cart(cart_id)


@router.post("/addCartItem", response_model=CartResponse)
def add_cart_item(body: AddCartItemRequest, conn=Depends(get_db_connection)):
    return StoreRepository(conn).add_cart_item(body)


@router.post("/removeCartItem", response_model=CartResponse)
def remove_cart_item(body: RemoveCartItemRequest, conn=Depends(get_db_connection)):
    return StoreRepository(conn).remove_cart_item(body)
