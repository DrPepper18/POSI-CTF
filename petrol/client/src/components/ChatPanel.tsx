import { FormEvent, useEffect, useState } from 'react';
import { Chat } from '../types/chat';
import { Message } from '../types/message';
import { messagesService } from '../api/messages';
import { Loading } from './Loading';
import { Input } from './Input';
import { Button } from './Button';
import { observer } from 'mobx-react-lite';
import { userStore } from '../store/store';

export const ChatPanel = observer((props: { chat: Chat }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [debounce, setDebounce] = useState<boolean>(false);

  useEffect(() => {
    messagesService
      .getMessages(props.chat.id, 0)
      .then((res) => setMessages(res.messages))
      .finally(() => setIsLoading(false));
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);
    const text = formData.get('text') as string;

    messagesService.sendMessage(props.chat.id, text).then(() =>
      setMessages([
        ...messages,
        {
          id: 0,
          createdAt: new Date().toISOString(),
          from: {
            id: userStore.user.id,
            email: userStore.user.email,
            chats: [],
          },
          text: text,
        },
      ]),
    );
  };

  const onInput = () => {
    if (debounce) return;
    messagesService.sendTypingActivity(props.chat.id);
    setTimeout(() => {
      setDebounce(false);
    }, 5000);
    setDebounce(true);
  }

  return (
    <div>
      {isLoading ? (
        <Loading size={40} hidden={false} />
      ) : (
        <div>
          <div className="flex flex-col p-4 gap-5 h-[85vh] overflow-auto">
            {messages.map((message, idx) => (
              <div
                key={idx}
                className="flex flex-row gap-2 border-b-2 border-gray-300"
              >
                <span className="text-sm text-gray-500">
                  {message.from.email}:
                </span>
                <span className="text-sm text-gray-700">{message.text}</span>
              </div>
            ))}
          </div>
          <form className="flex w-full" onSubmit={onSubmit}>
            <Input
              className="w-full m-2 border-gray-300 border-2 rounded-xl outline-none"
              name="text"
              placeholder="Your message goes here..."
              onChange={onInput}
            />
            <Button title="Send" submit />
          </form>
        </div>
      )}
    </div>
  );
});
