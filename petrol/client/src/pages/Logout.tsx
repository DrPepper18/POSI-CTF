import { useEffect } from "react";
import { useNavigate } from "react-router";
import { PETROL_TOKEN } from "../config";

export const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem(PETROL_TOKEN);
    navigate('/login');
  }, []);
  
  return <></>;
};
