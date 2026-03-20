from datetime import datetime, timezone, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.config import settings
from app.database import get_db
from app.models import Loan, Book, Member
from app.schemas import LoanCreate, LoanResponse, LoanListResponse, ReturnBookResponse

router = APIRouter(prefix="/loans", tags=["Loans"])


def _sync_overdue_loans(db: Session):
    """Update status of overdue loans."""
    now = datetime.now(timezone.utc)
    db.query(Loan).filter(
        Loan.status == "active",
        Loan.due_date < now
    ).update({"status": "overdue"}, synchronize_session=False)
    db.commit()


def _get_loan_with_relations(loan_id: int, db: Session) -> Loan:
    loan = (
        db.query(Loan)
        .options(joinedload(Loan.book), joinedload(Loan.member))
        .filter(Loan.id == loan_id)
        .first()
    )
    if not loan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Loan not found")
    return loan


@router.post("/borrow", response_model=LoanResponse, status_code=status.HTTP_201_CREATED)
def borrow_book(loan_in: LoanCreate, db: Session = Depends(get_db)):
    """Record a member borrowing a book."""
    book = db.query(Book).filter(Book.id == loan_in.book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")

    member = db.query(Member).filter(Member.id == loan_in.member_id).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")

    if not member.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive member cannot borrow books"
        )

    if book.available_copies < 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No copies of this book are currently available"
        )

    # Check if member already has this book
    existing_loan = db.query(Loan).filter(
        Loan.book_id == loan_in.book_id,
        Loan.member_id == loan_in.member_id,
        Loan.status.in_(["active", "overdue"])
    ).first()
    if existing_loan:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Member already has this book checked out"
        )

    period = loan_in.loan_period_days or settings.loan_period_days
    now = datetime.now(timezone.utc)
    due_date = now + timedelta(days=period)

    loan = Loan(
        book_id=loan_in.book_id,
        member_id=loan_in.member_id,
        borrowed_at=now,
        due_date=due_date,
        status="active",
    )
    book.available_copies -= 1

    db.add(loan)
    db.commit()
    db.refresh(loan)
    return _get_loan_with_relations(loan.id, db)


@router.post("/{loan_id}/return", response_model=ReturnBookResponse)
def return_book(loan_id: int, db: Session = Depends(get_db)):
    """Record a borrowed book being returned."""
    loan = _get_loan_with_relations(loan_id, db)

    if loan.status == "returned":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This book has already been returned"
        )

    now = datetime.now(timezone.utc)
    fine = 0.0

    if now > loan.due_date:
        overdue_days = (now - loan.due_date).days
        fine = round(overdue_days * settings.fine_per_day, 2)

    loan.returned_at = now
    loan.fine_amount = fine
    loan.status = "returned"
    loan.book.available_copies += 1

    db.commit()
    db.refresh(loan)

    refreshed = _get_loan_with_relations(loan_id, db)
    message = f"Book returned successfully."
    if fine > 0:
        message += f" Fine of ${fine:.2f} applied for {(now - loan.due_date).days} overdue days."

    return {"loan": refreshed, "fine_amount": fine, "message": message}


@router.get("/", response_model=LoanListResponse)
def list_loans(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status: active, returned, overdue"),
    db: Session = Depends(get_db),
):
    """List all loans with optional status filter."""
    _sync_overdue_loans(db)

    query = db.query(Loan).options(joinedload(Loan.book), joinedload(Loan.member))

    if status_filter:
        if status_filter not in ("active", "returned", "overdue"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="status must be one of: active, returned, overdue"
            )
        query = query.filter(Loan.status == status_filter)

    total = query.count()
    loans = query.order_by(Loan.borrowed_at.desc()).offset(skip).limit(limit).all()
    return {"total": total, "loans": loans}


@router.get("/member/{member_id}", response_model=LoanListResponse)
def get_member_loans(
    member_id: int,
    active_only: bool = Query(False),
    db: Session = Depends(get_db),
):
    """Get all loans for a specific member."""
    _sync_overdue_loans(db)

    member = db.query(Member).filter(Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")

    query = (
        db.query(Loan)
        .options(joinedload(Loan.book), joinedload(Loan.member))
        .filter(Loan.member_id == member_id)
    )
    if active_only:
        query = query.filter(Loan.status.in_(["active", "overdue"]))

    loans = query.order_by(Loan.borrowed_at.desc()).all()
    return {"total": len(loans), "loans": loans}


@router.get("/book/{book_id}", response_model=LoanListResponse)
def get_book_loans(book_id: int, db: Session = Depends(get_db)):
    """Get loan history for a specific book."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")

    loans = (
        db.query(Loan)
        .options(joinedload(Loan.book), joinedload(Loan.member))
        .filter(Loan.book_id == book_id)
        .order_by(Loan.borrowed_at.desc())
        .all()
    )
    return {"total": len(loans), "loans": loans}


@router.get("/overdue", response_model=LoanListResponse)
def get_overdue_loans(db: Session = Depends(get_db)):
    """Get all overdue loans."""
    _sync_overdue_loans(db)
    loans = (
        db.query(Loan)
        .options(joinedload(Loan.book), joinedload(Loan.member))
        .filter(Loan.status == "overdue")
        .order_by(Loan.due_date.asc())
        .all()
    )
    return {"total": len(loans), "loans": loans}


@router.get("/{loan_id}", response_model=LoanResponse)
def get_loan(loan_id: int, db: Session = Depends(get_db)):
    """Get a single loan by ID."""
    return _get_loan_with_relations(loan_id, db)
