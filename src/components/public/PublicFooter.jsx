import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { APP_NAME } from "@/lib/brand";
import { FOOTER_COLUMNS } from "@/lib/publicNav";

const PublicFooter = () => {
  return (
    <footer className="bg-linear-to-b from-sidebar to-sidebar-end text-sidebar-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4 md:px-6 lg:grid-cols-7">
        <div className="sm:col-span-2 md:col-span-4 lg:col-span-2">
          <Logo showTagline light />
          <p className="mt-4 max-w-sm text-sm text-sidebar-foreground/70">
            Rent, sell and manage property in Bangladesh — and find trusted mistri, vehicles and builders near you.
          </p>
        </div>

        {FOOTER_COLUMNS.map(({ title, links }) => (
          <div key={title}>
            <h3 className="text-sm font-semibold">{title}</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-sidebar-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-sidebar-foreground/60 md:px-6">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default PublicFooter;
