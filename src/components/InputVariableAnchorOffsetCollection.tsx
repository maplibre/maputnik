import React from "react";
import capitalize from "lodash.capitalize";
import { type WithTranslation, withTranslation } from "react-i18next";
import latest from "@maplibre/maplibre-gl-style-spec/dist/latest.json";

import { InputNumber } from "./InputNumber";
import { InputEnum } from "./InputEnum";
import { InputButton } from "./InputButton";
import { DeleteValueInputButton } from "./InputDynamicArray";
import { type VariableAnchorOffsetCollection } from "../libs/spec-helper";

const anchorOptions = Object.keys(latest.layout_symbol["text-variable-anchor"].values).map(v => [v, capitalize(v)]);

export type InputVariableAnchorOffsetCollectionProps = {
  value?: VariableAnchorOffsetCollection
  onChange?(value: VariableAnchorOffsetCollection | undefined): unknown
  "aria-label"?: string
  label?: string
};

type InputVariableAnchorOffsetCollectionInternalProps = InputVariableAnchorOffsetCollectionProps & WithTranslation;

/** Edits the anchor and offset pairs of a `text-variable-anchor-offset` value, one row per anchor */
class InputVariableAnchorOffsetCollectionInternal extends React.Component<InputVariableAnchorOffsetCollectionInternalProps> {
  get values(): VariableAnchorOffsetCollection {
    return this.props.value || [];
  }

  changeAnchor(pairIdx: number, anchor: string) {
    const values = this.values.slice(0);
    values[pairIdx * 2] = anchor;
    this.props.onChange?.(values);
  }

  changeOffset(pairIdx: number, axis: 0 | 1, newValue: number | undefined) {
    const values = this.values.slice(0);
    const offset = (values[pairIdx * 2 + 1] as [number, number]).slice(0) as [number, number];
    offset[axis] = newValue ?? 0;
    values[pairIdx * 2 + 1] = offset;
    this.props.onChange?.(values);
  }

  addValue = () => {
    this.props.onChange?.([...this.values, anchorOptions[0][0], [0, 0]]);
  };

  deleteValue(pairIdx: number) {
    const values = this.values.slice(0);
    values.splice(pairIdx * 2, 2);
    this.props.onChange?.(values.length > 0 ? values : undefined);
  }

  render() {
    const t = this.props.t;
    const i18nProps = { t, i18n: this.props.i18n, tReady: this.props.tReady };
    const label = this.props["aria-label"] || this.props.label;
    const rows = [];
    for (let i = 0; i < this.values.length / 2; i++) {
      const anchor = this.values[i * 2] as string;
      const [x, y] = this.values[i * 2 + 1] as [number, number];
      const row = i + 1;
      rows.push(<div key={i} className="maputnik-array-block">
        <div className="maputnik-array-block-action">
          <DeleteValueInputButton onClick={() => this.deleteValue(i)} {...i18nProps} />
        </div>
        <div className="maputnik-array-block-content">
          <div className="maputnik-variable-anchor-offset">
            <InputEnum
              options={anchorOptions}
              value={anchor}
              onChange={(v) => this.changeAnchor(i, v as string)}
              aria-label={t("{{label}} row {{row}} anchor", { label, row })}
            />
            <InputNumber
              value={x}
              onChange={(v) => this.changeOffset(i, 0, v)}
              aria-label={t("{{label}} row {{row}} X offset", { label, row })}
            />
            <InputNumber
              value={y}
              onChange={(v) => this.changeOffset(i, 1, v)}
              aria-label={t("{{label}} row {{row}} Y offset", { label, row })}
            />
          </div>
        </div>
      </div>);
    }

    return (
      <div className="maputnik-array">
        {rows}
        <InputButton
          className="maputnik-array-add-value"
          onClick={this.addValue}
        >
          {t("Add value")}
        </InputButton>
      </div>
    );
  }
}

export const InputVariableAnchorOffsetCollection = withTranslation()(InputVariableAnchorOffsetCollectionInternal);
