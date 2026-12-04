import React from "react";
import Color from "color";
import {ChromePicker, type ColorResult} from "react-color";
import lodash from "lodash";

const viewportMargin = 8;

function formatColor(color: ColorResult): string {
  const rgb = color.rgb;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})`;
}

export type InputColorProps = {
  onChange(...args: unknown[]): unknown
  name?: string
  value?: string
  doc?: string
  style?: object
  default?: string
  "aria-label"?: string
};

/*** Number fields with support for min, max and units and documentation*/
type InputColorState = {
  pickerOpened: boolean
  pickerPosition?: { end: number, top: number }
};

export class InputColor extends React.Component<InputColorProps, InputColorState> {
  state: InputColorState = {
    pickerOpened: false
  };
  colorInput: HTMLInputElement | null = null;
  pickerPanel = React.createRef<HTMLDivElement>();

  constructor (props: InputColorProps) {
    super(props);
    this.onChangeNoCheck = lodash.throttle(this.onChangeNoCheck, 1000/30);
  }

  onChangeNoCheck(v: string) {
    this.props.onChange(v);
  }

  componentDidUpdate(_previousProps: InputColorProps, previousState: InputColorState) {
    if (previousState.pickerOpened === this.state.pickerOpened) return;

    if (this.state.pickerOpened) {
      this.positionPicker();
      window.addEventListener("resize", this.positionPicker);
      window.addEventListener("scroll", this.positionPicker, true);
    } else {
      this.removePositionListeners();
    }
  }

  componentWillUnmount() {
    this.removePositionListeners();
  }

  removePositionListeners() {
    window.removeEventListener("resize", this.positionPicker);
    window.removeEventListener("scroll", this.positionPicker, true);
  }

  positionPicker = () => {
    const input = this.colorInput;
    const panel = this.pickerPanel.current;
    if (!input || !panel) return;

    const anchor = input.getBoundingClientRect();
    const { width, height } = panel.getBoundingClientRect();
    const viewport = document.documentElement;
    const isRtl = getComputedStyle(panel).direction === "rtl";
    // Inline offsets are measured from the viewport's inline-end edge (the right in LTR, the left in RTL),
    // so the same placement works in both directions.
    const anchorEnd = isRtl ? anchor.left : viewport.clientWidth - anchor.right;
    const maxEnd = viewport.clientWidth - width - viewportMargin;
    const maxTop = viewport.clientHeight - height - viewportMargin;
    const preferredEnd = anchorEnd - width - viewportMargin;
    const alternativeEnd = anchorEnd + anchor.width + viewportMargin;
    const fitsBetterAtStart = preferredEnd < viewportMargin && alternativeEnd <= maxEnd;
    const end = Math.max(viewportMargin, Math.min(maxEnd, fitsBetterAtStart ? alternativeEnd : preferredEnd));
    const top = Math.max(viewportMargin, Math.min(maxTop, anchor.top));

    if (this.state.pickerPosition?.end !== end || this.state.pickerPosition?.top !== top) {
      this.setState({ pickerPosition: { end, top } });
    }
  };

  togglePicker = () => {
    this.setState(({ pickerOpened }) => ({ pickerOpened: !pickerOpened, pickerPosition: undefined }));
  };

  get color() {
    // Catch invalid color.
    try {
      return Color(this.props.value).rgb();
    }
    catch(err) {
      console.warn("Error parsing color: ", err);
      return Color("rgb(255,255,255)");
    }
  }

  onChange (v: string) {
    this.props.onChange(v === "" ? undefined : v);
  }

  render() {
    const position = this.state.pickerPosition;
    const currentColor = this.color.object();
    const currentChromeColor = {
      r: currentColor.r,
      g: currentColor.g,
      b: currentColor.b,
      // Rename alpha -> a for ChromePicker
      a: currentColor.alpha!
    };

    const picker = <div
      className="maputnik-color-picker-offset"
      style={{
        position: "fixed",
        zIndex: 1,
        insetInlineEnd: position?.end,
        top: position?.top,
        visibility: position ? "visible" : "hidden",
      }}>
      <div
        ref={this.pickerPanel}
        className="maputnik-color-picker-panel"
        style={{
          width: "225px",
          maxWidth: `calc(100vw - ${viewportMargin * 2}px)`,
          maxHeight: `calc(100vh - ${viewportMargin * 2}px)`,
          overflow: "auto",
        }}
      >
        <ChromePicker
          styles={{ default: { picker: { width: "100%" } } }}
          color={currentChromeColor}
          onChange={c => this.onChangeNoCheck(formatColor(c))}
        />
      </div>
      <div
        className="maputnik-color-picker-offset"
        onClick={this.togglePicker}
        style={{
          zIndex: -1,
          position: "fixed",
          top: "0px",
          right: "0px",
          bottom: "0px",
          left: "0px",
        }}
      />
    </div>;

    const swatchStyle = {
      backgroundColor: this.props.value
    };

    return <div className="maputnik-color-wrapper">
      {this.state.pickerOpened && picker}
      {/* Opens the picker like the input does; hidden from screen readers since the input is the accessible control */}
      <div className="maputnik-color-swatch" style={swatchStyle} onClick={this.togglePicker} aria-hidden="true"></div>
      <input
        aria-label={this.props["aria-label"]}
        spellCheck="false"
        autoComplete="off"
        className="maputnik-color"
        ref={(input) => {this.colorInput = input;}}
        onClick={this.togglePicker}
        style={this.props.style}
        name={this.props.name}
        placeholder={this.props.default}
        value={this.props.value ? this.props.value : ""}
        onChange={(e) => this.onChange(e.target.value)}
      />
    </div>;
  }
}
