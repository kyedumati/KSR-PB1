from pydantic import BaseModel, ConfigDict


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: str
    brand: str
    price: int
    stock: int
    rating: float
    image: str


class CartCreatedResponse(BaseModel):
    id: int
    status: str


class AddCartItemRequest(BaseModel):
    cart_id: int
    product_id: int
    quantity: int


class RemoveCartItemRequest(BaseModel):
    cart_id: int
    product_id: int


class CartLineResponse(BaseModel):
    product_id: int
    name: str
    image: str
    price: int
    quantity: int
    line_total: int


class CartResponse(BaseModel):
    id: int
    status: str
    items: list[CartLineResponse]
    total: int


class PlaceOrderRequest(BaseModel):
    cart_id: int


class OrderLineResponse(BaseModel):
    product_id: int
    name: str
    quantity: int
    unit_price: int
    line_total: int


class OrderResponse(BaseModel):
    id: int
    cart_id: int
    total: int
    items: list[OrderLineResponse]
