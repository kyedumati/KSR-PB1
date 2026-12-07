from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, cart, departments, employees, leave, orders, products
from store.store_repository import prepare_store


@asynccontextmanager
async def lifespan(app: FastAPI):
    prepare_store()
    yield


app = FastAPI(title="Acme HR Backend API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(employees.router)
app.include_router(departments.router)
app.include_router(auth.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(leave.router)


@app.get("/")
def home():
    return {"Hello": "World, welcome to Acme HR Backend API"}
