import type { SVGProps } from "react";

export type IconName = "discord" | "twitter" | "opensea" | "arrow";

// Inline SVG paths — no icon library, zero bundle weight.
const PATHS: Record<IconName, React.ReactNode> = {
  discord: (
    <path
      fill="currentColor"
      d="M19.3 5.3A17 17 0 0 0 15 4l-.2.4a12 12 0 0 1 3.8 1.9 15.7 15.7 0 0 0-13.2 0A12 12 0 0 1 9.2 4.4L9 4a17 17 0 0 0-4.3 1.3C2 9.4 1.3 13.4 1.7 17.4A17 17 0 0 0 6.9 20l.4-.6a11 11 0 0 1-1.8-.9l.4-.3a12 12 0 0 0 10.2 0l.5.3c-.6.4-1.2.7-1.8.9l.4.6a17 17 0 0 0 5.2-2.6c.5-4.6-.7-8.6-3.1-12.1ZM8.5 15c-1 0-1.9-1-1.9-2.1 0-1.2.8-2.1 1.9-2.1s1.9 1 1.9 2.1c0 1.2-.9 2.1-1.9 2.1Zm7 0c-1 0-1.9-1-1.9-2.1 0-1.2.8-2.1 1.9-2.1s1.9 1 1.9 2.1c0 1.2-.9 2.1-1.9 2.1Z"
    />
  ),
  twitter: (
    <path
      fill="currentColor"
      d="M17.5 3h3.1l-6.8 7.8L21.7 21h-6.2l-4.9-6.4L4.9 21H1.8l7.3-8.3L2 3h6.3l4.4 5.9L17.5 3Zm-1.1 16.1h1.7L7.1 4.8H5.3l11.1 14.3Z"
    />
  ),
  opensea: (
    <path
      fill="currentColor"
      d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM6.9 12.9l.1-.1 2.1-3.3a.1.1 0 0 1 .2 0c.3.8.6 1.8.5 2.4-.1.5-.4 1-.7 1.4H7c-.1 0-.2-.2-.1-.4Zm11 1.4c0 .1 0 .1-.1.2l-.9.6c-.1 0-.1.1-.2.2-.4.6-.8 1.4-1.7 1.4h-4c-1.3 0-2.4-1.1-2.4-2.5v-.1H4.4c-.1 0-.2-.1-.1-.3l.5-.7h2.3l-2.8-4.4a.2.2 0 0 1 0-.2l1.2-1.9c.1-.1.2-.1.3 0l2.5 3.9V6.3c0-.1.1-.3.3-.3h1c.1 0 .2.1.2.2v3.6c0 .1.1.1.2.1l1-1c.1 0 .2-.1.3 0l.9.6c.1.1.1.2 0 .3l-2 2.9c0 .1 0 .2.1.2h5.4c.1 0 .2.1.2.3Z"
    />
  ),
  arrow: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M5 12h14M13 6l6 6-6 6"
    />
  ),
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
  title?: string;
}

// Inline-SVG icon; inherits currentColor. Pass `title` for an accessible name.
export default function Icon({ name, size = 20, title, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {PATHS[name]}
    </svg>
  );
}
