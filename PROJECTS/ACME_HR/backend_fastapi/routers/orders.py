from fastapi import APIRouter, Depends

from connection import get_db_connection
from models.store_model import OrderResponse, PlaceOrderRequest
from store.store_repository import StoreRepository

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("/placeOrder", status_code=201, response_model=OrderResponse)
def place_order(body: PlaceOrderRequest, conn=Depends(get_db_connection)):
    return StoreRepository(conn).place_order(body.cart_id)


@router.get("/getOrder/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, conn=Depends(get_db_connection)):
    return StoreRepository(conn).get_order(order_id)
