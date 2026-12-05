import classnames from "classnames";
import { useSelect } from "downshift";
import { MdMoreVert } from "react-icons/md";

export type LayerEditorMenuItem = {
  text: string
  handler: () => void
  disabled?: boolean
  wdKey: string
};

type LayerEditorMenuProps = {
  items: LayerEditorMenuItem[]
};

export function LayerEditorMenu({ items }: LayerEditorMenuProps) {
  const { isOpen, highlightedIndex, getToggleButtonProps, getMenuProps, getItemProps } = useSelect({
    items,
    itemToString: (item) => item?.text ?? "",
    isItemDisabled: (item) => !!item.disabled,
    toggleButtonId: "skip-target-layer-editor",
    // Nothing stays selected, so picking the same action twice runs it twice.
    selectedItem: null,
    onSelectedItemChange: ({ selectedItem }) => selectedItem?.handler(),
  });

  return <div className="more-menu">
    <span
      {...getToggleButtonProps({ "aria-label": "Layer options", title: "Layer options" })}
      data-wd-key="skip-target-layer-editor"
      className="more-menu__button"
    >
      <MdMoreVert className="more-menu__button__svg" />
    </span>
    <ul {...getMenuProps()} className="more-menu__menu" hidden={!isOpen}>
      {isOpen && items.map((item, index) => <li
        key={item.wdKey}
        {...getItemProps({ item, index })}
        className={classnames("more-menu__menu__item", {
          "more-menu__menu__item--highlighted": highlightedIndex === index,
        })}
        data-wd-key={item.wdKey}
      >
        {item.text}
      </li>)}
    </ul>
  </div>;
}
