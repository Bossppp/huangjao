type Props = {
  greeting: string;
  prefix: string;
  firstName: string;
  specialty: string;
  hospitalName: string;
};

/**
 * Page greeting on the light surface, just above the ภาพรวม overview.
 * Notification + logout live in DoctorTopNavbar (app chrome), so this is a
 * plain presentational block.
 */
export default function DoctorHeader({
  greeting,
  prefix,
  firstName,
  specialty,
  hospitalName,
}: Props) {
  return (
    <header className="px-5 pt-6 pb-1">
      <p className="text-font-cl2 text-sm">{greeting}</p>
      <h1 className="text-font-cl1 text-2xl font-bold">
        {prefix}
        {firstName}
      </h1>
      <p className="text-font-cl2 text-xs">
        {specialty}
        {hospitalName ? ` · ${hospitalName}` : ""}
      </p>
    </header>
  );
}
