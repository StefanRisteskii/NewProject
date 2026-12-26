import { useCallback, useId, useMemo, useRef } from "react";
import { createListCollection, Portal, Select } from "@chakra-ui/react";
import Icon from "./Icon";

const optionKey = (option) => `${typeof option.value}:${option.value}`;

export default function Dropdown({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  disabled = false,
  error,
  label,
  leadingIcon,
  className = "",
  id,
}) {
  const errorId = useId();
  const triggerRef = useRef(null);
  const portalContainer = useRef(null);
  const setTriggerRef = useCallback((element) => {
    triggerRef.current = element;
    // A native modal is in the browser's top layer. Keep its menu inside it.
    portalContainer.current = element?.closest("dialog") ?? element?.ownerDocument.body ?? null;
  }, []);

  const collection = useMemo(() => createListCollection({
    items: options,
    itemToString: (option) => option.label,
    itemToValue: optionKey,
  }), [options]);
  const selected = options.find((option) => option.value === value);
  const errorMessage = typeof error === "string" ? error : null;

  return (
    <Select.Root
      unstyled
      className={`dropdown ${className}`}
      collection={collection}
      value={selected ? [optionKey(selected)] : []}
      onValueChange={({ items }) => {
        if (items.length) onChange(items[0].value);
      }}
      disabled={disabled}
      invalid={Boolean(error)}
      ids={id ? { trigger: id } : undefined}
      positioning={{ strategy: "fixed", placement: "bottom-start", sameWidth: true, gutter: 6, flip: true }}
      lazyMount
      unmountOnExit
    >
      <Select.Label className={label ? "dropdown-label" : "dropdown-label dropdown-label-hidden"}>
        {label || placeholder}
      </Select.Label>
      <Select.Control className="dropdown-control">
        <Select.Trigger
          ref={setTriggerRef}
          className="dropdown-trigger"
          aria-describedby={errorMessage ? errorId : undefined}
          title={selected?.label}
          onPointerDownCapture={(event) => {
            // Close another menu before this trigger receives focus.
            const trigger = event.currentTarget;
            const openTriggers = trigger.ownerDocument.querySelectorAll(".dropdown-trigger[data-state='open']");
            openTriggers.forEach((openTrigger) => {
              if (openTrigger !== trigger) openTrigger.click();
            });
          }}
        >
          <span className="dropdown-trigger-content">
            {leadingIcon && <Icon name={leadingIcon} size={18}/>}
            <Select.ValueText className="dropdown-value" placeholder={placeholder}/>
          </span>
          <Select.Indicator className="dropdown-chevron"><Icon name="chevronDown"/></Select.Indicator>
        </Select.Trigger>
      </Select.Control>
      {errorMessage && <span id={errorId} className="error dropdown-error" role="alert">{errorMessage}</span>}
      <Portal container={portalContainer}>
        <Select.Positioner>
          <Select.Content
            className="dropdown-menu"
            onKeyDownCapture={(event) => {
              if (event.key !== "Tab") return;
              // Return to the trigger so native Tab/Shift+Tab follows the form order.
              event.stopPropagation();
              triggerRef.current?.click();
              triggerRef.current?.focus({ preventScroll: true });
            }}
          >
            {options.length === 0 && <div className="dropdown-empty">No options available.</div>}
            {options.map((option) => (
              <Select.Item key={optionKey(option)} item={option} className="dropdown-option" title={option.label}>
                <Select.ItemText className="dropdown-option-text">{option.label}</Select.ItemText>
                <Select.ItemIndicator className="dropdown-check"><Icon name="check" size={16}/></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  );
}
