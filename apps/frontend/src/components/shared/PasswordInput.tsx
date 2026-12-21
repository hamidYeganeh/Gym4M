import { useState } from "react";
import { Input, InputProps } from "@repo/ui/kit/Input";
import { HiOutlineEyeOff, HiOutlineEye } from "react-icons/hi";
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
    <Input
      {...rest}
      ref={ref}
      type={pwInputType}
      dir="ltr"
      prefix={
        <button
          type="button"
          aria-label="نمایش یا پنهان کردن رمز"
          className="cursor-pointer select-none text-xl"
          role="button"
          onClick={onPasswordVisibleClick}
        >
          {pwInputType === "password" ? <HiOutlineEyeOff /> : <HiOutlineEye />}
        </button>
      }
    />
  );
};

export default PasswordInput;
