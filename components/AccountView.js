import { Fragment } from "react";
import Avatar from "./Avatar";
import Icon from "./Icon";
import AccountForm from "./AccountForm";

// info: [[label, value, locked?]]
export default function AccountView({ name, role, info }) {
  return (
    <div className="stack">
      <h1>Akun saya</h1>
      <div className="grid cols-2">
        <section className="card stack-s">
          <div className="who-row"><Avatar name={name} size={60} /><div><h2 style={{ margin: 0 }}>{name}</h2><small className="muted">{role}</small></div></div>
          <dl className="mini">
            {info.map(([l, v, locked]) => (<Fragment key={l}><dt>{l}</dt><dd>{v}{locked && <span className="lock-tag"><Icon name="lock" size={12} /> terkunci</span>}</dd></Fragment>))}
          </dl>
          <p className="note blue"><Icon name="info" size={18} /><span><strong>Data dasar dikelola sekolah</strong><small>Nama, NIS, dan nomor WA orang tua tidak bisa diubah sendiri agar tidak disalahgunakan.</small></span></p>
        </section>
        <AccountForm />
      </div>
    </div>
  );
}
