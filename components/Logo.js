import Icon from "./Icon";

export default function Logo({ light = false, sub }) {
  return (
    <div className={"logo-wrap" + (light ? " light" : "")}>
      <span className="logo"><Icon name="shield" size={18} /></span>
      <span className="logo-text">
        <strong>AsramaPass</strong>
        {sub && <small>{sub}</small>}
      </span>
    </div>
  );
}
