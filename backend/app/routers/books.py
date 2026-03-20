from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Book
from app.schemas import BookCreate, BookUpdate, BookResponse, BookListResponse

router = APIRouter(prefix="/books", tags=["Books"])


@router.post("/", response_model=BookResponse, status_code=status.HTTP_201_CREATED)
def create_book(book_in: BookCreate, db: Session = Depends(get_db)):
    """Create a new book record."""
    if book_in.isbn:
        existing = db.query(Book).filter(Book.isbn == book_in.isbn).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Book with ISBN {book_in.isbn} already exists"
            )

    book = Book(
        **book_in.model_dump(),
        available_copies=book_in.total_copies
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return book


@router.get("/", response_model=BookListResponse)
def list_books(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None, description="Search by title or author"),
    genre: Optional[str] = Query(None),
    available_only: bool = Query(False),
    db: Session = Depends(get_db),
):
    """List all books with optional filters."""
    query = db.query(Book)

    if search:
        query = query.filter(
            (Book.title.ilike(f"%{search}%")) | (Book.author.ilike(f"%{search}%"))
        )
    if genre:
        query = query.filter(Book.genre.ilike(f"%{genre}%"))
    if available_only:
        query = query.filter(Book.available_copies > 0)

    total = query.count()
    books = query.offset(skip).limit(limit).all()
    return {"total": total, "books": books}


@router.get("/{book_id}", response_model=BookResponse)
def get_book(book_id: int, db: Session = Depends(get_db)):
    """Get a single book by ID."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")
    return book


@router.patch("/{book_id}", response_model=BookResponse)
def update_book(book_id: int, book_in: BookUpdate, db: Session = Depends(get_db)):
    """Update a book record."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")

    update_data = book_in.model_dump(exclude_unset=True)

    if "total_copies" in update_data:
        new_total = update_data["total_copies"]
        currently_borrowed = book.total_copies - book.available_copies
        if new_total < currently_borrowed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot reduce total copies below {currently_borrowed} (currently borrowed)"
            )
        update_data["available_copies"] = new_total - currently_borrowed

    for field, value in update_data.items():
        setattr(book, field, value)

    db.commit()
    db.refresh(book)
    return book


@router.delete("/{book_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_book(book_id: int, db: Session = Depends(get_db)):
    """Delete a book record (only if no active loans)."""
    from app.models import Loan
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")

    active_loans = db.query(Loan).filter(
        Loan.book_id == book_id,
        Loan.status.in_(["active", "overdue"])
    ).count()
    if active_loans > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete book with active loans"
        )

    db.delete(book)
    db.commit()
