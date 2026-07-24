from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# MySQL Connection String
# Format: "mysql+pymysql://<username>:<password>@<host>:<port>/<database_name>"
# Note: If you are using XAMPP or a default local MySQL install, the username is usually "root" and the password is "" (empty).
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:8520@127.0.0.1:3306/complaint_db"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()