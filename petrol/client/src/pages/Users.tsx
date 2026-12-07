import { useEffect, useState } from 'react';
import { UserResponse, usersService } from '../api/user';
import { Loading } from '../components/Loading';
import { Button } from '../components/Button';
import { Overlay } from '../components/Overlay';
import { StartDialogPanel } from '../components/StartDialogPanel';
import { observer } from 'mobx-react-lite';
import { userStore } from '../store/store';

export const Users = observer(() => {
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [selectedUser, setSelectedUser] = useState<number>(0);

  useEffect(() => {
    usersService
      .getUsers(0)
      .then((users) => setUsers(users.filter(user => user.id !== userStore.user.id)))
      .catch((err) => alert(err.response.data.message))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="w-full px-16 py-4">
      {isLoading ? (
        <Loading size={40} hidden={false} />
      ) : (
        <ul>
          {users.map((user, idx) => (
            <li key={idx} className='flex flex-row font-bold text-lg text-blue-500 py-4'>
              {user.isOnline ? (
                <div className='text-green-400 text-xl'>●</div>
              ) : (
                <div className='text-gray-400 text-xl'>●</div>
              )}
              <span className='px-2'>ID#{user.id}. {user.email}</span>
              <Button title='Start dialog' onClick={() => setSelectedUser(user.id)}/>
            </li>
          ))}
        </ul>
      )}
      {
        selectedUser > 0 && (
          <Overlay>
            <StartDialogPanel
              userId={selectedUser}
              onClose={() => setSelectedUser(0)}
            />
          </Overlay>
        )
      }
    </div>
  );
});
