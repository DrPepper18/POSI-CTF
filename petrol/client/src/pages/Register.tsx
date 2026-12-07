import { Link } from '../components/Link';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { authService } from '../api/auth';

export const Register = () => {
  const navigate = useNavigate();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get('email') as string;
    const password1 = formData.get('password1') as string;
    const password2 = formData.get('password2') as string;

    if (password1 !== password2) {
      alert('Passwords do not match');
      return;
    }

    authService
      .register(email, password1, password2)
      .then(() => {
        navigate('/login');
      })
      .catch((err) => alert(err.response.data.message));
  };

  return (
    <div className="w-screen h-screen flex justify-center items-center">
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-5 items-center border-2 border-blue-400 rounded-xl px-4 py-6"
      >
        <h2 className="font-bold text-3xl text-blue-600">Register</h2>
        <Input name="email" type="email" placeholder="E-mail" />
        <Input name="password1" type="password" placeholder="Password" />
        <Input name="password2" type="password" placeholder="Repeat password" />
        <Link title="Have an account?" href="/login" />
        <Button title="Submit" submit />
      </form>
    </div>
  );
};
