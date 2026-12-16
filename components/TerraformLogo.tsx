/**
 * The official Terraform logo mark (simple-icons path), rendered inline so it
 * needs no asset fetch and inherits the course purple brand color.
 */
export function TerraformLogo({ size = 30 }: { size?: number }) {
  return (
    <svg
      role="img"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="#7B42BC"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Terraform logo"
      style={{ flexShrink: 0 }}
    >
      <title>Terraform</title>
      <path d="M1.44 0v7.575l6.561 3.79V3.787zm21.12 4.227l-6.561 3.791v7.574l6.56-3.787zM8.72 4.23v7.575l6.561 3.787V8.018zm0 8.405v7.575L15.28 24v-7.578z" />
    </svg>
  );
}