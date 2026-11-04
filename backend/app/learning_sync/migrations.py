"""Established migration runner. Caller owns privileged connection; never application credentials."""
from pathlib import Path
from alembic.config import Config
from alembic import command

def migrate(connection,revision='head',*,down=False):
    config=Config()
    config.set_main_option('script_location',str(Path(__file__).resolve().parents[2]/'alembic'))
    config.attributes['connection']=connection
    (command.downgrade if down else command.upgrade)(config,revision)
