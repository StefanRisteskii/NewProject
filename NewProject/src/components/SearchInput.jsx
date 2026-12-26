import Icon from "./Icon";
export default function SearchInput({ value, onChange, placeholder }) {
  return <div className="search-input">
    <Icon name="search"/>
    <input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={event => onChange(event.target.value)}/>
  </div>;
}
