import type { IContentSwitcher } from "./content-switcher.interface";
import "./content-switcher.styles.scss";

const ContentSwitcher = <T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
}: IContentSwitcher<T>) => (
  <div className="content-switcher" role="group" aria-label={ariaLabel}>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default ContentSwitcher;
