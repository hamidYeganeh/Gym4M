import { useState } from "react";
import Select from "@repo/ui/kit/Select";
import { Icon, iconNames, isIconName, type IconName } from "@repo/icons";

export default function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (name: string) => void;
}) {
  const [query, setQuery] = useState("");
  const options = iconNames
    .filter((name) =>
      name.includes(query.trim().toLowerCase().replaceAll(" ", "-")),
    )
    .slice(0, 60);
  return (
    <div className="grid gap-2 min-w-0">
      <label htmlFor="resource-icon">آیکون</label>
      <Select<{ label: string; value: IconName }, false>
        inputId="resource-icon"
        instanceId="resource-icon"
        isClearable
        isSearchable
        placeholder="جست‌وجوی نام انگلیسی آیکون"
        noOptionsMessage={() => "آیکونی پیدا نشد"}
        options={options.map((name) => ({ label: name, value: name }))}
        value={isIconName(value) ? { label: value, value } : null}
        onInputChange={setQuery}
        filterOption={null}
        onChange={(option) => onChange(option?.value ?? "")}
        formatOptionLabel={(item) => (
          <span className="flex gap-3 items-center" dir="ltr">
            <Icon name={item.value} size={22} />
            {item.label}
          </span>
        )}
      />
      {value && !isIconName(value) && <small>نام قبلی آیکون {value}</small>}
    </div>
  );
}
