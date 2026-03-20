from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://library_user:library_pass@localhost:5432/library_db"
    fine_per_day: float = 0.50
    loan_period_days: int = 14

    class Config:
        env_file = ".env"


settings = Settings()
