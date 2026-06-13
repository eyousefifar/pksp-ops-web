import { Input, type InputProps } from "@/components/ui/input";

export type LinkFieldOption = {
  value: string;
  label?: string;
};

type LinkFieldInputProps = InputProps & {
  options?: LinkFieldOption[];
};

export function LinkFieldInput({ options = [], list, ...props }: LinkFieldInputProps) {
  const listId = list ?? (props.name ? `${props.name}-options` : undefined);

  return (
    <>
      <Input
        {...props}
        list={options.length > 0 ? listId : undefined}
        aria-autocomplete={options.length > 0 ? "list" : props["aria-autocomplete"]}
      />
      {options.length > 0 && listId ? (
        <datalist id={listId}>
          {options.map((option) => (
            <option key={option.value} value={option.value} label={option.label ?? option.value}>
              {option.label ?? option.value}
            </option>
          ))}
        </datalist>
      ) : null}
    </>
  );
}
