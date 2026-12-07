import { ReactNode, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { PETROL_TOKEN } from '../config';
import { Header } from '../components/Header';
import { usersService } from '../api/user';
import { observer } from 'mobx-react-lite';
import { userStore } from '../store/store';
import { Loading } from '../components/Loading';

export const SecureLayout = observer((props: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem(PETROL_TOKEN);
    if (token) {
      usersService.getMe().then((user) => {
        userStore.user = user;
        usersService
          .refreshOnline()
          .then((res) => {
            localStorage.removeItem(PETROL_TOKEN);
            localStorage.setItem(PETROL_TOKEN, res.token);
          })
          .finally(() => setIsLoading(false));
      });
      return;
    }
    navigate('/login', { replace: true });
  }, []);

  return (
    <div className="w-full px-8">
      <Header />
      {isLoading ? <Loading size={40} hidden={false} /> : <>{props.children}</>}
    </div>
  );
});
