import asyncio
from auth import register, login
from db import connect_db
from vaultee import add_document, get_user_docs, view_plaintext_doc, view_ciphertext_doc, get_users

class GlobalHandler(object):
    def __init__(self, rx, tx):
        self.rx = rx
        self.tx = tx

    async def run(self):
        self.tx.write("Добро пожаловать в систему безопасного хранения документов АО «ДНК»\n".encode('utf-8'))
        await self.tx.drain()
        while True:
            try:
                line = await self.rx.readline()

                input_data = line.strip()
                if not input_data:
                    break

                await self.process_command(input_data)
                await self.tx.drain()

            except:
                self.tx.write(f"Что-то пошло не так :( \n".encode('utf-8'))
                break

    async def process_command(self, input_data):
        args = input_data.decode().split(' ')
        command = args[0]

        if command == "register":
            if len(args) != 3:
                self.tx.write("Введи свой юзернейм и пароль\n".encode('utf-8'))
                return
            await register(self.tx, args)

        elif command == "login":
            if len(args) != 3:
                self.tx.write("Укажи свой юзернейм и пароль\n".encode('utf-8'))
                return
            await login(self.tx, args)

        elif command == "get_user_docs":
            if len(args) != 3:
                self.tx.write("Укажи свою сессию и юзернейм пользователя\n".encode('utf-8'))
                return
            await get_user_docs(self.tx, args)

        elif command == "add_document":
            if len(args) != 4:
                self.tx.write(
                    "Укажи свою сессию, имя документа и какую информацию хочешь внести\n".encode('utf-8'))
                return
            await add_document(self.tx, args)

        elif command == "view_plaintext_doc":
            if len(args) != 3:
                self.tx.write("Укажи свой сессию и токен доступа к документу\n".encode('utf-8'))
                return
            await view_plaintext_doc(self.tx, args)

        elif command == "view_ciphertext_doc":
            if len(args) != 3:
                self.tx.write("Укажи свой сессию и название документа\n".encode('utf-8'))
                return
            await view_ciphertext_doc(self.tx, args)

        elif command == "get_users":
            if len(args) != 2:
                self.tx.write("Укажи свою сессию\n".encode('utf-8'))
                return
            await get_users(self.tx, args)
        else:
            self.tx.write("Такую услугу не предоставляем\n".encode('utf-8'))


async def handle_connection(reader, writer):
    s = GlobalHandler(reader, writer)
    await s.run()
    writer.close()
    await writer.wait_closed()


async def main():
    await connect_db()

    server = await asyncio.start_server(handle_connection, host="0.0.0.0", port="6666")

    async with server:
        await server.serve_forever()


if __name__ == "__main__":
    asyncio.run(main())