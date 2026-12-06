from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session 
import models
import schemas
from database import engine, get_db
import os

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message" : "Hola!"}

def get_plant_or_404(db: Session, plant_id: int) -> models.Plant:
    plant = db.get(models.Plant, plant_id)
    if plant is None:
        raise HTTPException(status_code=404, detail="plant not found")
    return plant

@app.post("/plants", response_model=schemas.PlantResponse, status_code=201)
def create_plant(plant: schemas.PlantCreate, db: Session=Depends(get_db)):
    
    db_plant = models.Plant(genus=plant.genus, species=plant.species, quantity=plant.quantity)
    db.add(db_plant)
    db.commit()
    db.refresh(db_plant)

    return db_plant


@app.get("/plants", response_model=list[schemas.PlantResponse])
def get_plants(db: Session = Depends(get_db)):

    # query every row in the Plant table
    return db.query(models.Plant).all()

@app.get("/plants/{plant_id}", response_model=schemas.PlantResponse)
def get_plant(plant_id: int, db: Session = Depends(get_db)):

    return get_plant_or_404(db, plant_id)

@app.delete("/plants/{plant_id}", status_code=204)
def delete_plant(plant_id: int, db: Session = Depends(get_db)):
    plant = get_plant_or_404(db, plant_id)
    db.delete(plant)
    db.commit()

# PUT: replace/update - complete new representation "replace resource w/this"
@app.put("/plants/{plant_id}", response_model=schemas.PlantResponse)
def update_plant(plant_id: int, plant: schemas.PlantUpdate, db: Session=Depends(get_db)):

    existing_plant = get_plant_or_404(db, plant_id)
    
    existing_plant.genus = plant.genus
    existing_plant.species = plant.species
    existing_plant.quantity = plant.quantity

    db.commit()
    db.refresh(existing_plant)

    return existing_plant

# PATCH: partial update - "change these parts"
@app.patch("/plants/{plant_id}", response_model=schemas.PlantResponse)
def patch_plant(plant_id: int, plant: schemas.PlantPatch, db: Session = Depends(get_db)):

    existing_plant = get_plant_or_404(db, plant_id)
    
    # model_dump w/exclude_unset set to True means "give me only the fields the frontend actually provided"
    new_data = plant.model_dump(exclude_unset=True)

    # setattr() is a built-in Python f'n that lets you set an object's attributes dynamically
    for field, value in new_data.items():
        setattr(existing_plant, field, value)
    
    db.commit()
    db.refresh(existing_plant)

    return existing_plant


