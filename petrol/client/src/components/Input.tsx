export const Input = (props: {
  name: string;
  className?: string;
  type?: 'password' | 'text' | 'email';
  placeholder: string;
  onChange?: () => void;
}) => {
  return (
    <input
      className={
        props.className ??
        'p-2 outline-none border-2 border-blue-300 rounded-xl focus:border-blue-500 duration-150'
      }
      onChange={props.onChange}
      name={props.name}
      type={props.type}
      placeholder={props.placeholder ?? 'text'}
    />
  );
};
