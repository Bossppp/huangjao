type Props = React.SVGProps<SVGSVGElement>;

export function PatientFace(props: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      width="64"
      height="64"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#EF5706" />
      <ellipse cx="22" cy="28" rx="3" ry="2" fill="#ffffff" />
      <ellipse cx="42" cy="28" rx="3" ry="2" fill="#ffffff" />
      <path d="M22 42 L42 42" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
