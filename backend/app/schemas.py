from datetime import datetime, date
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel, EmailStr, field_validator, ConfigDict


# --- Book Schemas ---

class BookBase(BaseModel):
    title: str
    author: str
    isbn: Optional[str] = None
    genre: Optional[str] = None
    published_year: Optional[int] = None
    description: Optional[str] = None
    total_copies: int = 1

    @field_validator("total_copies")
    @classmethod
    def total_copies_must_be_positive(cls, v: int) -> int:
        if v < 1:
            raise ValueError("total_copies must be at least 1")
        return v

    @field_validator("published_year")
    @classmethod
    def published_year_valid(cls, v: Optional[int]) -> Optional[int]:
        if v is not None and (v < 1000 or v > datetime.now().year):
            raise ValueError(f"published_year must be between 1000 and {datetime.now().year}")
        return v

    @field_validator("isbn")
    @classmethod
    def isbn_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            cleaned = v.replace("-", "").replace(" ", "")
            if len(cleaned) not in (10, 13):
                raise ValueError("ISBN must be 10 or 13 digits")
        return v


class BookCreate(BookBase):
    pass


class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    genre: Optional[str] = None
    published_year: Optional[int] = None
    description: Optional[str] = None
    total_copies: Optional[int] = None


class BookResponse(BookBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    available_copies: int
    created_at: datetime
    updated_at: datetime


class BookListResponse(BaseModel):
    total: int
    books: List[BookResponse]


# --- Member Schemas ---

class MemberBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None


class MemberCreate(MemberBase):
    pass


class MemberUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    is_active: Optional[bool] = None


class MemberResponse(MemberBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    membership_date: date
    is_active: bool
    created_at: datetime
    updated_at: datetime


class MemberListResponse(BaseModel):
    total: int
    members: List[MemberResponse]


# --- Loan Schemas ---

class LoanCreate(BaseModel):
    book_id: int
    member_id: int
    loan_period_days: Optional[int] = None  # Override default loan period


class LoanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    book_id: int
    member_id: int
    borrowed_at: datetime
    due_date: datetime
    returned_at: Optional[datetime]
    fine_amount: Decimal
    status: str
    book: BookResponse
    member: MemberResponse


class LoanListResponse(BaseModel):
    total: int
    loans: List[LoanResponse]


class ReturnBookResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    loan: LoanResponse
    fine_amount: Decimal
    message: str
