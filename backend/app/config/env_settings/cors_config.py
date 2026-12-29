from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic_settings import BaseSettings, SettingsConfigDict


class CORSConfig(BaseSettings):
    """
    Pydantic class for pulling/storing CORS middleware configuration settings.
    Check ``template.env`` for expected .env keys.
    """

    model_config = SettingsConfigDict(env_prefix="CORS_")
    allow_origins: list[str]
    allow_credentials: bool
    allow_method: list[str]
    allow_headers: list[str]


def add_cors_middleware(app: FastAPI) -> None:
    """
    Adds the cors middleware to the FastAPI app

    :param app: FastAPI app to add the middleware to
    """
    settings = CORSConfig()
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allow_origins,
        allow_credentials=settings.allow_credentials,
        allow_methods=settings.allow_method,
        allow_headers=settings.allow_headers,
    )
