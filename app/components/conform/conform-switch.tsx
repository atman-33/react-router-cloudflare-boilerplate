import { type FieldMetadata, getInputProps } from "@conform-to/react";
import { Label } from "~/components/ui/label";
import { Switch } from "~/components/ui/switch";

interface ConformSwitchProps<Schema>
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  metadata: FieldMetadata<Schema>;
}

const ConformSwitch = <Schema,>({
  metadata,
  label,
  className,
  ...props
}: ConformSwitchProps<Schema>) => {
  // `type` is dropped on purpose: Switch renders a button, not an <input>.
  const { type: _type, ...inputProps } = getInputProps(metadata, {
    type: "checkbox",
    value: "true",
  });

  return (
    <div className="flex flex-col">
      <div className="flex items-center space-x-2">
        <Switch
          {...inputProps}
          {...props}
          className={`${className} ${metadata.errors ? "border-red-500" : ""}`}
          id={inputProps.id}
        />
        <Label htmlFor={inputProps.id}>{label}</Label>
      </div>
      {metadata.errors ? (
        <div>
          {metadata.errors.map((e, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: error messages have no stable id
            <p className="py-2 text-red-500" key={index}>
              {e}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export { ConformSwitch };
