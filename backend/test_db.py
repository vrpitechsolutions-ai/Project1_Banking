
from sqlalchemy import text
from app.db.session import engine

try:
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT current_database(), current_user")
        ).fetchone()

        print("DATABASE CONNECTED SUCCESSFULLY")
        print("Database:", result[0])
        print("User:", result[1])

except Exception as error:
    print("DATABASE CONNECTION FAILED")
    print(error)
