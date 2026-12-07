export const Link = (props: { title: string; href: string }) => {
  return (
    <a
      className="font-bold outline-none text-blue-400 hover:text-blue-600 text-lg duration-150"
      href={props.href}
    >
      {props.title}
    </a>
  );
};
