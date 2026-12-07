from fastapi import APIRouter, Depends

from connection import get_db_connection
from models.store_model import ProductResponse
from store.store_repository import StoreRepository

router = APIRouter(prefix="/products", tags=["products"])


@router.get("/getProducts", response_model=list[ProductResponse])
def get_products(conn=Depends(get_db_connection)):
    return StoreRepository(conn).get_products()


@router.get("/getProduct/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, conn=Depends(get_db_connection)):
    return StoreRepository(conn).get_product(product_id)
