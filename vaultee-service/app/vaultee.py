from db import *
import random
from crypto import encrypt1, encrypt2, generateLCG, LCG

async def add_document(tx, args):
    try:
        session_uuid = args[1]
        document_name = args[2]
        plaintext = args[3]

        user = await get_user_id_by_session_uuid(session_uuid)
        if user is None:
            tx.write("Сессия недействительна\n".encode('utf-8'))
            return

        user_id = user[0]

        document = await get_document_by_name(document_name)
        if document is not None:
            tx.write("Документ с таким именем уже есть.\n".encode('utf-8'))
            return

        lcg_data = await get_lcg()

        if lcg_data is None:
            lcg = generateLCG()
            await save_lcg(str(lcg.multiplier), str(lcg.increment), str(lcg.modulus), str(lcg.seed))
        else:
            lcg = LCG(int(lcg_data[1]), int(lcg_data[2]), int(lcg_data[3]), int(lcg_data[4]))

        token = str(lcg.next())
        cipher_num = random.randint(1, 2)

        if cipher_num == 1:
            ciphertext = encrypt1(plaintext) + '|1'
        else:
            ciphertext = encrypt2(plaintext) + '|2'

        document_id = await insert_document(document_name, plaintext, ciphertext, token)

        await link_document_to_user(user_id, document_id)

        await save_lcg(str(lcg.multiplier), str(lcg.increment), str(lcg.modulus), str(lcg.seed))

        tx.write(f"Документ '{document_name}' добавлен успешно! Токен доступа: {token}\n".encode('utf-8'))

    except Exception as e:
        tx.write(f"Ошибка при добавлении документа {e} :(\n".encode('utf-8'))


async def get_user_docs(tx, args):
    try:
        session_uuid = args[1]
        username = args[2]

        user = await get_user_id_by_session_uuid(session_uuid)
        if user is None:
            tx.write("Сессия недействительна\n".encode('utf-8'))
            return

        target_user = await get_user_by_username(username)
        if target_user is None:
            tx.write("Пользователь не найден\n".encode('utf-8'))
            return

        target_user_id = target_user[0]

        documents = await get_user_documents(target_user_id)
        if documents:
            doc_names = ",".join([doc[1] for doc in documents])
            tx.write(f"Документы пользователя '{username}': {doc_names}\n".encode('utf-8'))
        else:
            tx.write(f"У пользователя '{username}' нет доступных документов\n".encode('utf-8'))

    except Exception as e:
        tx.write(f"Ошибка при получении документов {e} :(\n".encode('utf-8'))


async def get_users(tx, args):
    try:
        session_uuid = args[1]

        user_id = await get_user_id_by_session_uuid(session_uuid)
        if not user_id:
            tx.write("Неверная сессия.\n".encode('utf-8'))
            return

        users = await get_last_1000_usernames()
        if not users:
            tx.write("Нет доступных пользователей.\n".encode('utf-8'))
            return

        user_names = ",".join(users)
        tx.write(f"Доступные пользователи: {user_names}\n".encode('utf-8'))

    except Exception as e:
        tx.write(f"Ошибка при получении пользователей: {e}\n".encode('utf-8'))


async def view_plaintext_doc(tx, args):
    try:
        session_uuid = args[1]
        token = args[2]

        user_id = await get_user_id_by_session_uuid(session_uuid)
        if not user_id:
            tx.write("Неверная сессия.\n".encode('utf-8'))
            return

        document = await get_document_by_token(token)
        if document is None:
            tx.write("Документ с таким токеном не найден.\n".encode('utf-8'))
            return

        tx.write(f"Содержимое документа: {document[2]}\n".encode('utf-8'))

    except Exception as e:
        tx.write(f"Ошибка при просмотре документа: {e}\n".encode('utf-8'))

async def view_ciphertext_doc(tx, args):
    try:
        session_uuid = args[1]
        document_name = args[2]

        user_id = await get_user_id_by_session_uuid(session_uuid)
        if not user_id:
            tx.write("Неверная сессия.\n".encode('utf-8'))
            return

        document = await get_document_by_name(document_name)
        if document is None:
            tx.write("Документ с таким именем не найден.\n".encode('utf-8'))
            return

        tx.write(f"Зашифрованное содержимое документа: {document[3]}\n".encode('utf-8'))

    except Exception as e:
        tx.write(f"Ошибка при просмотре зашифрованного документа: {e}\n".encode('utf-8'))
