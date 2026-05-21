from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryOut, CategoryTree
from app.core.dependencies import require_admin, get_current_active_user
from app.core.exceptions import NotFoundException, ConflictException

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("/", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    """List all categories (flat)."""
    return db.query(Category).all()


@router.get("/tree", response_model=List[CategoryTree])
def category_tree(db: Session = Depends(get_db)):
    """Return categories as a nested tree (root nodes with children)."""
    roots = db.query(Category).filter(Category.parent_id == None).all()
    return roots


@router.get("/{category_id}", response_model=CategoryOut)
def get_category(category_id: int, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise NotFoundException("Category not found")
    return cat


@router.post("/", response_model=CategoryOut, status_code=201, dependencies=[Depends(require_admin)])
def create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    if db.query(Category).filter(Category.name == payload.name).first():
        raise ConflictException("Category name already exists")
    if payload.parent_id:
        parent = db.query(Category).filter(Category.id == payload.parent_id).first()
        if not parent:
            raise NotFoundException("Parent category not found")
    cat = Category(**payload.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.put("/{category_id}", response_model=CategoryOut, dependencies=[Depends(require_admin)])
def update_category(category_id: int, payload: CategoryUpdate, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise NotFoundException("Category not found")
    if payload.name and payload.name != cat.name:
        if db.query(Category).filter(Category.name == payload.name).first():
            raise ConflictException("Category name already exists")
        cat.name = payload.name
    if payload.description is not None:
        cat.description = payload.description
    if payload.parent_id is not None:
        if payload.parent_id == category_id:
            from app.core.exceptions import BadRequestException
            raise BadRequestException("Category cannot be its own parent")
        cat.parent_id = payload.parent_id
    db.commit()
    db.refresh(cat)
    return cat


@router.delete("/{category_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_category(category_id: int, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise NotFoundException("Category not found")
    db.delete(cat)
    db.commit()
