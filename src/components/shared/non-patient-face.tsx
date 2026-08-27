type Props = React.SVGProps<SVGSVGElement>;

export function NonPatientFace(props: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      width="64"
      height="64"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#00CD78" />
      <circle cx="22" cy="28" r="2.6" fill="#ffffff" />
      <circle cx="42" cy="28" r="2.6" fill="#ffffff" />
      <path
        d="M21 38 Q32 50 43 38"
        stroke="#ffffff"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
