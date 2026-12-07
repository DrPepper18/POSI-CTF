import { useEffect, useState } from 'react';
import { Chat } from '../types/chat';
import { chatsService } from '../api/chats';
import { Loading } from '../components/Loading';
import io from 'socket.io-client';
import { SOCKET_URL } from '../config';
import { ChatButton } from '../components/ChatButton';
import { ChatPanel } from '../components/ChatPanel';
import { observer } from 'mobx-react-lite';
import { userStore } from '../store/store';
import { Event } from '../types/event';
import { EventType } from '../types/event-type';

export const Home = observer(() => {
  const [isLoading, setIsLoading] = useState(true);
  const [chats, setChats] = useState<Chat[]>([]);
  const [typingChats, setTypingChats] = useState<number[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat>();

  useEffect(() => {
    chatsService
      .getChats()
      .then((res) => setChats(res.chats))
      .catch((err) => alert(err.response.data.message))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    const instance = io(SOCKET_URL, {
      query: {
        userId: userStore.user.id,
      },
    });
    instance.on('event', (msg) => {
      const decoder = new TextDecoder('utf-8');
      const text = decoder.decode(new Uint8Array(msg));
      const event = JSON.parse(text) as Event;
      console.log(event);
      if (event.type === EventType.TYPING) {
        setTypingChats((prev) => [...prev, event.content.chatId]);
        setTimeout(
          () => setTypingChats((prev) => prev.splice(0, prev.length - 1)),
          5000,
        );
        return;
      }
      if (
        event.type === EventType.NEW_MESSAGE &&
        event.content.from.id === userStore.user.id
      )
        return;
      console.log(chats, event.content.chatId);
      if (!chats.find((chat) => chat.id === event.content.chatId)) {
        setChats((prev) => [
          ...prev,
          {
            id: event.content.chatId,
            users: [userStore.user, event.content.sender],
            lastMessage: event.content,
            updatedAt: new Date().toISOString(),
          },
        ]);
        return;
      }
      setChats((prev) =>
        prev.map((chat) => {
          if (chat.id === event.content.chatId) {
            return {
              ...chat,
              lastMessage: event.content,
              updatedAt: new Date().toISOString(),
            };
          }
          return chat;
        }),
      );
    });

    return () => {
      instance.disconnect();
    };
  }, []);

  return (
    <div className="px-18">
      <div className="my-4">
        {isLoading ? (
          <Loading size={40} hidden={false} />
        ) : (
          <div className="flex flex-row gap-5">
            <div className="flex flex-col h-[90vh] w-[40vw] border-2 rounded-xl border-blue-300">
              {chats.length === 0 && (
                <span className="text-center my-4 text-lg text-blue-500">
                  Empty...
                </span>
              )}
              {chats.map((chat, idx) => (
                <div
                  key={idx}
                  onClick={() => setCurrentChat(chat)}
                  className="cursor-pointer"
                >
                  <ChatButton
                    chat={chat}
                    isTyping={typingChats.includes(chat.id)}
                  />
                </div>
              ))}
            </div>
            <div className="w-[60vw] h-[90vh] border-2 rounded-xl border-blue-300">
              {currentChat && <ChatPanel chat={currentChat} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
