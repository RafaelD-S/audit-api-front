export interface IContentSwitcherOption<T extends string> {
  label: string;
  value: T;
}

export interface IContentSwitcher<T extends string> {
  ariaLabel: string;
  options: readonly IContentSwitcherOption<T>[];
  value: T;
  onChange: (value: T) => void;
}
