import { useId } from "react";
import type { ITextField } from "./text-field.interface";
import "./text-field.styles.scss";

const TextField = ({ label, id, className, ...inputProps }: ITextField) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="text-field" aria-disabled={inputProps.disabled}>
      <label className="text-field__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...inputProps}
        className={`text-field__input${className ? ` ${className}` : ""}`}
        id={inputId}
      />
    </div>
  );
};

export default TextField;
