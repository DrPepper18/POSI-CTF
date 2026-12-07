import { Chat } from '../types/chat';

export const ChatButton = (props: { chat: Chat; isTyping: boolean }) => {
  return (
    <div className="flex flex-row items-center m-2 px-4 py-6 border-2 border-gray-300 rounded-xl">
      <span className="mx-2 text-lg text-blue-400 ">CHAT#{props.chat.id}</span>
      <span className="text-md">
        {props.isTyping ? (
          <span className="">User typing...</span>
        ) : (
          <>
            {props.chat.lastMessage.from.email}: {props.chat.lastMessage.text}
          </>
        )}
      </span>
    </div>
  );
};
