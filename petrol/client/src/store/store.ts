import { makeAutoObservable } from 'mobx';

class UserStore {
  user = {
    id: 0,
    email: ''
  };

  constructor() {
    makeAutoObservable(this);
  }
}

export const userStore = new UserStore();
