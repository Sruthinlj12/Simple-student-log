from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models.models import Student
from schemas.schemas import StudentCreate, StudentRead, StudentUpdate


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Student Details API", lifespan=lifespan)
DatabaseSession = Annotated[Session, Depends(get_db)]


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "Student Details API", "docs": "/docs"}


@app.post(
    "/students",
    response_model=StudentRead,
    status_code=status.HTTP_201_CREATED,
)
def create_student(student_data: StudentCreate, db: DatabaseSession) -> Student:
    student = Student(**student_data.model_dump())
    db.add(student)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A student with this email already exists.",
        ) from exc

    db.refresh(student)
    return student


@app.get("/students", response_model=list[StudentRead])
def list_students(db: DatabaseSession) -> list[Student]:
    return list(db.scalars(select(Student).order_by(Student.student_id)).all())


@app.get("/students/{student_id}", response_model=StudentRead)
def get_student(student_id: int, db: DatabaseSession) -> Student:
    student = db.get(Student, student_id)
    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )
    return student


@app.patch("/students/{student_id}", response_model=StudentRead)
def update_student(
    student_id: int,
    student_data: StudentUpdate,
    db: DatabaseSession,
) -> Student:
    student = db.get(Student, student_id)
    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    for field, value in student_data.model_dump(exclude_unset=True).items():
        setattr(student, field, value)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A student with this email already exists.",
        ) from exc

    db.refresh(student)
    return student


@app.delete(
    "/students/{student_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_student(student_id: int, db: DatabaseSession) -> Response:
    student = db.get(Student, student_id)
    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    db.delete(student)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
