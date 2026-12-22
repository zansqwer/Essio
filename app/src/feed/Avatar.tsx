interface AvatarProps {
  name: string;
  src: string;
  color?: string;
  className: string;
}

export function Avatar({ name, src, color = '#2f3336', className }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={className} style={{ background: color }}>
      {initials}
      <img
        className="avatar-img"
        src={src}
        alt=""
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
}
