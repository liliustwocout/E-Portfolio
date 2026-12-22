// Laptop or phone bezel around any media.
export default function DeviceFrame({ kind = 'laptop', children, className = '' }) {
  return (
    <div className={`device device--${kind} ${className}`}>
      <div className="device__screen">{children}</div>
      {kind === 'laptop' && <div className="device__base" aria-hidden="true" />}
    </div>
  )
}
