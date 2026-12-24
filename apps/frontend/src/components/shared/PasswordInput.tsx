import { useState } from "react";
import { Input, InputProps } from "@repo/ui/kit/Input";
import { HiOutlineEyeOff, HiOutlineEye } from "@repo/icons";
import type { MouseEvent, Ref } from "react";

interface PasswordInputProps extends InputProps {
  onVisibleChange?: (visible: boolean) => void;
  ref?: Ref<HTMLInputElement>;
}

const PasswordInput = (props: PasswordInputProps) => {
  const { onVisibleChange, ref, ...rest } = props;

  const [pwInputType, setPwInputType] = useState("password");

  const onPasswordVisibleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const nextValue = pwInputType === "password" ? "text" : "password";
    setPwInputType(nextValue);
    onVisibleChange?.(nextValue === "text");
  };

  return (
    <span className="relative block w-full">
      <Input
        {...rest}
        ref={ref}
        type={pwInputType}
        dir="ltr"
        style={{ ...rest.style, paddingRight: "3rem" }}
      />
      <button
        type="button"
        aria-label="نمایش یا پنهان کردن رمز"
        className="absolute right-1 top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-lg hover:bg-black/10 text-xl"
        aria-pressed={pwInputType === "text"}
        onClick={onPasswordVisibleClick}
      >
        {pwInputType === "password" ? <HiOutlineEyeOff /> : <HiOutlineEye />}
      </button>
    </span>
  );
};

export default PasswordInput;
