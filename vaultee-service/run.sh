#!/bin/sh
chown -R userok:2000 ./data
su userok -c "touch data/sqlite.db"
su userok -c "sqlite3 data/sqlite.db < init.sql"
su userok -c "PYTHONUNBUFFERED=1 python3 /service/main.py"