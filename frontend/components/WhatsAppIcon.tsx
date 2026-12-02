import React from "react";

interface WhatsAppIconProps {
  size?: number;
  color?: string;
  className?: string;
}

export default function WhatsAppIcon({
  size = 16,
  color = "currentColor",
  className,
}: WhatsAppIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      className={className}
      aria-hidden="true"
      style={{ flexShrink: 0, display: "inline-block" }}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.08c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.91-.12-.45-.14-1.02-.34-1.75-.66-3.08-1.33-5.09-4.44-5.24-4.65-.15-.2-1.25-1.66-1.25-3.17s.79-2.25 1.07-2.55c.28-.31.61-.39.81-.39h.59c.19 0 .44-.07.69.53.26.62.88 2.15.96 2.31.08.16.13.34.02.55-.1.2-.15.33-.31.51-.15.18-.32.4-.46.54-.15.15-.31.32-.13.62.18.31.79 1.31 1.7 2.12 1.17 1.04 2.15 1.36 2.46 1.52.31.15.49.13.67-.08.18-.2.77-.9.98-1.21.21-.31.41-.26.69-.15.28.1 1.8.85 2.11 1 .31.16.51.24.59.37.08.13.08.76-.16 1.44z" />
    </svg>
  );
}
