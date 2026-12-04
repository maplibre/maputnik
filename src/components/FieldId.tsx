
import latest from "@maplibre/maplibre-gl-style-spec/dist/latest.json";
import { Block } from "./Block";
import { InputString } from "./InputString";

type FieldIdProps = {
  value: string
  wdKey: string
  onChange(value: string | undefined): unknown
  error?: {message: string}
  commitOnBlur?: boolean
};

export const FieldId: React.FC<FieldIdProps> = (props) => {
  return (
    <Block label="ID" fieldSpec={latest.layer.id}
      data-wd-key={props.wdKey}
      error={props.error}
    >
      <InputString
        value={props.value}
        onInput={props.commitOnBlur ? undefined : props.onChange}
        onChange={props.commitOnBlur ? props.onChange : undefined}
        data-wd-key={props.wdKey + ".input"}
      />
    </Block>
  );
};
