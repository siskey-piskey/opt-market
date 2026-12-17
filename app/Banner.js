import Link from "next/link";

// Горизонтальный баннер страницы: оформление (градиент + узор) декоративное,
// текст — настоящий HTML. Высота задана aspect-ratio, чтобы не было CLS.
// С пропом href баннер целиком становится ссылкой, а кнопка-действие остаётся
// визуальным span (вложенные <a> недопустимы).
export default function Banner({
  title,
  subtitle,
  tone = "default",
  heading = "p",
  action,
  compact = false,
  href,
}) {
  const Heading = heading;
  const className = `banner banner--${tone}${compact ? " banner--compact" : ""}`;

  const inner = (
    <>
      <svg
        className="banner-decor"
        viewBox="0 0 400 200"
        aria-hidden="true"
        focusable="false"
      >
        <g fill="none" stroke="#ffffff" strokeWidth="1.5">
          <circle cx="60" cy="40" r="26" />
          <circle cx="140" cy="120" r="46" />
          <circle cx="265" cy="55" r="16" />
          <path d="M0 170 L400 60" />
          <path d="M0 195 L400 105" />
        </g>
        <g fill="#ffffff">
          <rect x="320" y="20" width="8" height="8" rx="2" />
          <rect x="345" y="45" width="8" height="8" rx="2" />
          <rect x="300" y="70" width="8" height="8" rx="2" />
        </g>
      </svg>

      <div className="banner-inner">
        <div className="banner-copy">
          <Heading className="banner-title">{title}</Heading>
          {subtitle ? <p className="banner-subtitle">{subtitle}</p> : null}
        </div>
        {action
          ? href
            ? <span className="banner-action">{action.label}</span>
            : (
              <Link className="banner-action" href={action.href}>
                {action.label}
              </Link>
            )
          : null}
      </div>
    </>
  );

  if (href) {
    return (
      <Link className={className} href={href}>
        {inner}
      </Link>
    );
  }

  return <section className={className}>{inner}</section>;
}
