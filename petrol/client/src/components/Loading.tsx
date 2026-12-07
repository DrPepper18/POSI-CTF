import UseAnimations from "react-useanimations";
import loading from "react-useanimations/lib/loading";

export const Loading = (props: {
  size: number;
  hidden: boolean;
  className?: string;
}) => {
  return (
    <div
      className={
        props.className ?? 'flex w-full h-full justify-center items-center'
      }
    >
      <UseAnimations
        animation={loading}
        size={props.size}
        strokeColor={props.hidden ? 'transparent' : 'blue'}
      />
    </div>
  );
};
