import { FormEvent } from 'react';
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router';
import { PETROL_TOKEN } from '../config';
import { authService } from '../api/auth';
import { Link } from '../components/Link';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { userStore } from '../store/store';

export const Login = observer(() => {
  const navigate = useNavigate();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);

    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    authService
      .login(email, password)
      .then((data) => {
        userStore.user = {
          id: data.id,
          email: email,
        }
        localStorage.setItem(PETROL_TOKEN, data.token);
        navigate('/');
      })
      .catch((err) => alert(err.response.data.message));
  };

  return (
    <div className="w-screen h-screen flex justify-center items-center">
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-5 items-center border-2 border-blue-400 rounded-xl px-4 py-6"
      >
        <h2 className="font-bold text-3xl text-blue-600">Login</h2>
        <Input name="email" type="email" placeholder="E-mail" />
        <Input name="password" type="password" placeholder="Password" />
        <Link title="Create an account" href="/register" />
        <Button title="Submit" submit />
      </form>
    </div>
  );
});
