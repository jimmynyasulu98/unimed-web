type DepartmentIconProps = {
  className?: string;
};

export function MedicalDepartmentIcon({ className }: DepartmentIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 48 48"
    >
      <path d="M18 17a6 6 0 1 0 12 0a6 6 0 0 0-12 0Z" />
      <path d="M13 38v-4.4c0-5.1 4.2-9.2 9.3-9.2h3.4c5.1 0 9.3 4.1 9.3 9.2V38" />
      <path d="M16 29.5c1.8 2.3 4.6 3.7 8 3.7s6.2-1.4 8-3.7" />
      <path d="M13.5 13.2v5.4a10.5 10.5 0 0 0 21 0v-5.4" />
      <path d="M11 13.2h5" />
      <path d="M32 13.2h5" />
      <path d="M24 8v7" />
      <path d="M20.5 11.5h7" />
    </svg>
  );
}

export function AccountsDepartmentIcon({ className }: DepartmentIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 48 48"
    >
      <path d="M13 28.5h5.2c1.8 0 3.2 1.4 3.2 3.2v5.1" />
      <path d="M35 28.5h-5.2a3.2 3.2 0 0 0-3.2 3.2v5.1" />
      <path d="M17.5 36.8h13" />
      <path d="M24 10.5v24" />
      <path d="M18.5 16.5h10.8" />
      <path d="M18.5 22.4h10.8" />
      <path d="M20.3 10.5h7.4a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-7.4a3 3 0 0 1-3-3v-12a3 3 0 0 1 3-3Z" />
      <path d="M12.5 20.2a5 5 0 0 0-3.2 4.6v2.7a3 3 0 0 0 3 3h1.9" />
      <path d="M35.5 20.2a5 5 0 0 1 3.2 4.6v2.7a3 3 0 0 1-3 3h-1.9" />
    </svg>
  );
}

export function InformationDepartmentIcon({ className }: DepartmentIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 48 48"
    >
      <path d="M18 11h12v9H18z" />
      <path d="M8.5 29h11v8h-11z" />
      <path d="M28.5 29h11v8h-11z" />
      <path d="M24 20v5.5" />
      <path d="M14 29v-3.5h20V29" />
      <path d="M11.5 33h5" />
      <path d="M31.5 33h5" />
      <path d="M21 15.5h6" />
      <path d="M21 11V8.5h6V11" />
    </svg>
  );
}
