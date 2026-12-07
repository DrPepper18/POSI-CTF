import { Link } from "./Link";
import { RiGasStationFill } from "react-icons/ri";

export const Header = () => {
  return (
    <div className="flex flex-row w-full p-2 bg-gray-100 rounded-xl">
      <a href="/">
        <RiGasStationFill
          className="text-blue-400 text-2xl cursor-pointer hover:text-blue-500 duration-150"
          size={48}
        />
      </a>
      <div className="flex gap-4 items-center ml-auto">
        <Link title="Explore" href="/users" />
        <Link title="Logout" href="/logout" />
      </div> 
    </div>
  );
};
