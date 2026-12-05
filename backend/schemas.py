from pydantic import BaseModel, ConfigDict, Field, field_validator

# POST
class PlantCreate(BaseModel):
    genus: str = Field(min_length=1)
    species: str = Field(min_length=1)
    quantity: int = Field(gt=0)

# PUT
class PlantUpdate(PlantCreate):
    pass
    # same fields and rules as PlantCreate

# PATCH
class PlantPatch(BaseModel):
    genus: str | None = Field(default=None, min_length=1)
    species: str | None = Field(default=None, min_length=1)
    quantity: int | None = Field(default=None, gt=0)

    @field_validator("genus", "species", "quantity")
    @classmethod
    def not_null(cls, value):
        if value is None:
            raise ValueError("cannot be null")
        return value

class PlantResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    genus: str
    species: str
    quantity: int

