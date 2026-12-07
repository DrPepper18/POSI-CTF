import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Home } from "./pages/Home";
import { Register } from "./pages/Register";
import { Login } from "./pages/Login";
import { SecureLayout } from "./layouts/Secure";
import { Logout } from "./pages/Logout";
import { Users } from "./pages/Users";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <SecureLayout>
            <Home />
          </SecureLayout>
        } />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/users" element={
          <SecureLayout>
            <Users />
          </SecureLayout>
        } />
        <Route path="*" element={
          <SecureLayout>
            <Home />
          </SecureLayout>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
