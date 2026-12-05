from pydantic import BaseModel

# POST
class PlantCreate(BaseModel):
    genus: str
    species: str
    quantity: int

# PUT
class PlantUpdate(BaseModel):
    genus: str
    species: str
    quantity: int

# PATCH
class PlantPatch(BaseModel):
    genus: str | None = None
    species: str | None = None
    quantity: int | None = None

class PlantResponse(BaseModel):
    id: int
    genus: str
    species: str
    quantity: int

    class Config:
        from_attributes = True
