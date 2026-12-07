export const Button = (props:{
  title: string,
  submit?: boolean
  onClick?: () => void
}) => {
  return (
    <button
      className="text-xl text-white font-bold bg-blue-400 px-4 py-2 rounded-lg hover:bg-blue-500 duration-150"
      type={props.submit ? 'submit' : 'button'}
      onClick={props.onClick}
    >{props.title}</button>
  )
};
