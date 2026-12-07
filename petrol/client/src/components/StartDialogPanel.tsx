import { FormEvent } from 'react';
import { Button } from './Button';
import { messagesService } from '../api/messages';
import { useNavigate } from 'react-router';

export const StartDialogPanel = (props: {
  userId: number;
  onClose: () => void;
}) => {
  const navigate = useNavigate();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);
    const text = formData.get('text') as string;

    messagesService
      .createChat(props.userId, text)
      .then(() => {
        navigate('/');
      })
      .catch((err) => alert(err.response.data.message));
  };

  return (
    <form onSubmit={onSubmit}>
      <h1>Start dialog</h1>
      <textarea name="text" placeholder="Type your message here..." required />
      <div>
        <Button title="Send message" submit />
        <Button title="Cancel" onClick={props.onClose} />
      </div>
    </form>
  );
};
