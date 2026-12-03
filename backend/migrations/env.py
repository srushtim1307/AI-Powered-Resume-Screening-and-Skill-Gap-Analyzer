from logging.config import fileConfig

from alembic import context

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Support running Alembic either from the deployment root (resumeai/)
# or from the parent workspace root (FML_CP/).
try:
    from backend.database import Base, engine
    from backend import models  # noqa: F401
except ModuleNotFoundError:
    from resumeai.backend.database import Base, engine
    from resumeai.backend import models  # noqa: F401

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = engine.url.render_as_string(hide_password=False)

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
