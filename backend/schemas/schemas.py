from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class StudentFields(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    age: int | None = Field(default=None, ge=0)
    gender: str | None = Field(default=None, max_length=10)
    email: EmailStr | None = Field(default=None, max_length=100)
    course: str | None = Field(default=None, max_length=100)
    phone: str | None = Field(default=None, max_length=15)


class StudentCreate(StudentFields):
    pass


class StudentUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    age: int | None = Field(default=None, ge=0)
    gender: str | None = Field(default=None, max_length=10)
    email: EmailStr | None = Field(default=None, max_length=100)
    course: str | None = Field(default=None, max_length=100)
    phone: str | None = Field(default=None, max_length=15)

    @field_validator("name", mode="before")
    @classmethod
    def name_cannot_be_null(cls, value: object) -> object:
        if value is None:
            raise ValueError("name cannot be null")
        return value


class StudentRead(StudentFields):
    model_config = ConfigDict(from_attributes=True)

    student_id: int
