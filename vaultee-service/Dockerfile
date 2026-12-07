FROM ubuntu:20.04

RUN apt-get update && apt-get -y upgrade && \
    apt-get install -y python3 python3-pip sqlite3 && \
    apt-get clean

RUN python3 -m pip install --no-cache-dir pycryptodome==3.14.1 aiosqlite==0.17.0
RUN python3 -m pip install sympy==1.8
RUN python3 -m pip install libnum==1.6.1
RUN mkdir /service && mkdir /service/data
WORKDIR /service

COPY app/ init.sql run.sh ./

RUN groupadd -g 2000 usergroup && \
    useradd -m -u 2001 -g usergroup userok

RUN chown -R userok:usergroup /service && \
    chmod +x main.py run.sh

CMD ["/service/run.sh"]
