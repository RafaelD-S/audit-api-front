import type SelectInline from "../select-inline/Select-inline";

export interface IInput extends React.ComponentProps<"textarea"> {
  label?: string;
  selectInline?: React.ReactElement<typeof SelectInline>;
}
