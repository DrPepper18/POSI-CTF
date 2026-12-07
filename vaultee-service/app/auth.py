from db import *
import uuid

MAX_SIZE_LOG_PASS = 100

async def register(tx, args):
    try:
        username = args[1]
        password = args[2]

        if is_bad_size(tx, username, MAX_SIZE_LOG_PASS) or is_bad_size(tx, password, MAX_SIZE_LOG_PASS):
            return

        if await get_user_by_username(username) is not None:
            tx.write("Пользователь с таким юзернеймом уже с нами\n".encode('utf-8'))
            return

        user_id = await insert_user(username, password)
        session_uuid = str(uuid.uuid4())
        await insert_session(session_uuid, user_id)

        await commit_transaction()
        tx.write("Успешная регистрация!\n".encode('utf-8'))

    except Exception as e:
        tx.write(f"Ошибка при регистрации {e} :(\n".encode('utf-8'))


async def login(tx, args):
    try:
        username = args[1]
        password = args[2]

        user = await get_user_by_username(username)
        user_id, user_password = user[0], user[2]

        if user is None or password != user_password:
            tx.write("Неправильный юзернейм или пароль\n".encode('utf-8'))
            return

        session = await get_session_by_user_id(user_id)
        tx.write(f"Добро пожаловать! Твоя сессия: {session[1]}\n".encode('utf-8'))

    except Exception as e:
        tx.write(f"Ошибка при входе {e} :(\n".encode('utf-8'))