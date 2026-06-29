# from fastapi import FastAPI
# from database.db import engine, Base  #Database connection engine, Parent class for all models
# from routers.auth import router as auth_router #Import router from auth file
# from routers import auth

# app = FastAPI()

# app.include_router(auth_router) #Add auth routes into FastAPI app.

# app.include_router(auth.router)

# @app.on_event("startup") #Run function automatically when server starts.
# async def startup(): #Async startup function.

#     async with engine.begin() as conn:
#         await conn.run_sync(Base.metadata.create_all) #Create all tables automatically.

# @app.get("/")
# async def home():
#     return {"message": "FastAPI PostgreSQL Project"}



from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from database.db import engine, Base
from routers.auth import router as auth_router
from routers.product import router as product_router

########################
## for image purpose

import os
os.makedirs("uploads", exist_ok=True)
########################

app = FastAPI()

app.include_router(product_router)
app.include_router(auth_router)

templates = Jinja2Templates(directory="templates")
app.mount("/static", StaticFiles(directory="static"), name="static")

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
async def index_page(request: Request):
    return templates.TemplateResponse(
        "index.html",
        {"request": request}
    )


@app.get("/register-page")
async def register_page(request: Request):
    return templates.TemplateResponse(
        "register.html",
        {"request": request}
    )


@app.get("/login-page")
async def login_page(request: Request):
    return templates.TemplateResponse(
        "login.html",
        {"request": request}
    )


@app.get("/add-product-page")
async def add_product_page(request: Request):
    return templates.TemplateResponse(
        "add_product.html",
        {"request": request}
    )


@app.get("/products-page")
async def products_page(request: Request):
    return templates.TemplateResponse(
        "products.html",
        {"request": request}
    )


@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)