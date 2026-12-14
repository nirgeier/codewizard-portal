import Link from "next/link";
import type { NavGroup } from "@/lib/nav";

export function SideNav({
  groups,
  coursePrefix,
  currentSlug,
}: {
  groups: NavGroup[];
  coursePrefix: string;
  currentSlug: string;
}) {
  return (
    <aside className="sidenav" aria-label="Course navigation">
      {groups.map((group) => (
        <div className="group" key={group.title}>
          <div className="group-title">{group.title}</div>
          {group.items.map((item) => (
            <div key={item.slug}>
              <Link
                href={`/${coursePrefix}/${item.slug}`}
                className={item.slug === currentSlug ? "active" : ""}
              >
                {item.label}
              </Link>
              {item.children?.map((child) => (
                <Link
                  key={child.slug}
                  href={`/${coursePrefix}/${child.slug}`}
                  className={child.slug === currentSlug ? "active" : ""}
                  style={{ paddingLeft: 12, fontSize: "0.88em" }}
                >
                  {child.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      ))}
    </aside>
  );
}