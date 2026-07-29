# from pydantic import BaseModel, EmailStr

# class Registerr(BaseModel):
#     name: str
#     email:EmailStr
#     address: str
#     phone: str
#     password:str
    
# class Login(BaseModel):
#     email: EmailStr
#     password:str

from pydantic import BaseModel, EmailStr, Field

class Registerr(BaseModel):
    name: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    address: str = Field(..., min_length=5)
    phone: str = Field(..., min_length=10, max_length=10)
    password: str = Field(..., min_length=6)


class Login(BaseModel):
    email: EmailStr
    password: str