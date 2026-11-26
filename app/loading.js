export default function Loading() {
  return (
    <div className="container">
      <div className="skeleton h1" />
      <div className="grid cols-3">
        <div className="skeleton card-sk" /><div className="skeleton card-sk" /><div className="skeleton card-sk" />
      </div>
      <div className="skeleton block-sk" />
    </div>
  );
}
