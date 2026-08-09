import { type FieldMetadata, getInputProps } from "@conform-to/react";
import { Input } from "~/components/ui/input";

type OptionType =
  | "number"
  | "search"
  | "color"
  | "date"
  | "datetime-local"
  | "email"
  | "file"
  | "hidden"
  | "month"
  | "password"
  | "range"
  | "tel"
  | "text"
  | "time"
  | "url"
  | "week";

// `ComponentProps<"input">` rather than `InputHTMLAttributes` so callers can
// pass a `ref` through to the underlying input; React 19 treats `ref` as an
// ordinary prop, and moving focus between fields needs one.
interface ConformInputProps<Schema> extends React.ComponentProps<"input"> {
  metadata: FieldMetadata<Schema>;
}

const ConformInput = <Schema,>({
  metadata,
  className,
  ...props
}: ConformInputProps<Schema>) => {
  const { type, ...restProps } = props;
  const inputProps = getInputProps(metadata, { type: type as OptionType });

  return (
    <div className="flex flex-col">
      <Input
        {...inputProps}
        {...restProps}
        className={`${className} ${metadata.errors ? "border-red-500" : ""}`}
      />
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

export { ConformInput };
