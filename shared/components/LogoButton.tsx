export interface Logo {
  src: string;
  alt: string;
}

const DEFAULT_LOGOS: Logo[] = [
  { src: "/codeWizard.png", alt: "CodeWizard" },
];

export default function LogoButton({ logos = DEFAULT_LOGOS }: { logos?: Logo[] }) {
  return (
    <span className="logo-btn">
      {logos.map((logo) => (
        <img key={logo.src} src={logo.src} alt={logo.alt} />
      ))}
    </span>
  );
}
