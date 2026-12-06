from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///garden.db")

engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False}
        )

SessionLocal = sessionmaker(
        autocommit = False,
        autoflush = False,
        bind=engine
        )

Base = declarative_base()

def get_db():

        # create a brand new database session
        db = SessionLocal()

        try:
                # give session to API endpoint
                yield db
        finally:
                # this always runs, even if an exception occurs
                # closing sessions is v important b/c it releases database resources
                db.close()