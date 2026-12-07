import argparse
from getpass import getpass
from html.parser import HTMLParser
import re
import secrets
import string
import sys
from urllib.parse import urljoin, urlsplit

import requests


class TokenParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.token = None

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == "input" and fields.get("name") == "csrf_token":
            self.token = fields.get("value")


def submit(session, base, path, data, expected, action):
    response = session.post(base + path, data=data, allow_redirects=False, timeout=15)
    location = response.headers.get("Location", "")
    if response.status_code not in (302, 303) or urljoin(base + path, location) != base + expected:
        raise ValueError(f"{action}: неожиданный ответ сервиса (HTTP {response.status_code}).")


def publish(base, username, password, count, public):
    profile = "/profile/" + username
    credentials = {"username": username, "password": password}
    with requests.Session() as session:
        submit(session, base, "/register", {**credentials, "confirm_password": password},
               "/login", "Регистрация")
        submit(session, base, "/login", credentials, profile, "Вход")

        for number in range(1, count + 1):
            response = session.get(base + "/poems/create", allow_redirects=False, timeout=15)
            if response.status_code != 200:
                raise ValueError(f"Форма создания недоступна (HTTP {response.status_code}).")
            form = TokenParser()
            form.feed(response.text)
            if not form.token:
                raise ValueError("В форме создания не найден CSRF-токен.")
            content = "".join(secrets.choice(string.ascii_uppercase + string.digits)
                              for _ in range(31)) + "="
            title = f"Poem {number}"
            data = {"title": title, "content": content, "csrf_token": form.token}
            if public:
                data["isPublic"] = "on"
            submit(session, base, "/poems/create", data, profile, f"Создание {title}")
            print(f"{title}: {content}", flush=True)


def main():
    parser = argparse.ArgumentParser(description="Регистрация в Poetica и создание поэм.")
    parser.add_argument("url", help="Базовый URL сервиса, включая http:// или https://")
    parser.add_argument("username", help="Имя нового пользователя: буквы A–Z, a–z, цифры, _ или -")
    parser.add_argument("--count", type=int, default=1, help="Количество поэм (по умолчанию 1)")
    parser.add_argument("--public", action="store_true", help="Сделать поэмы публичными")
    args = parser.parse_args()
    base = args.url.rstrip("/")
    parts = urlsplit(base)
    if parts.scheme not in ("http", "https") or not parts.hostname or parts.query or parts.fragment or parts.username is not None:
        parser.error("Укажите HTTP(S)-адрес сервиса без учетных данных, параметров и фрагмента.")
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,50}", args.username):
        parser.error("Недопустимое имя пользователя.")
    if args.count < 1:
        parser.error("--count должен быть положительным.")
    password = getpass("Пароль нового пользователя (8–50 символов): ")
    if not 8 <= len(password) <= 50:
        parser.error("Сервис поддерживает пароли длиной 8–50 символов.")
    try:
        publish(base, args.username, password, args.count, args.public)
    except (requests.RequestException, ValueError) as error:
        sys.exit(f"Остановлено: {error}")


if __name__ == "__main__":
    main()
