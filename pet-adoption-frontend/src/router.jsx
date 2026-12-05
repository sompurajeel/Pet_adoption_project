import { useEffect, useState } from "react";

// Tiny hash router: no extra dependency, and it works on any static host.
const read = () => (window.location.hash.replace(/^#/, "") || "/").split("?")[0];

export function useRoute() {
  const [path, setPath] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setPath(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}

export const go = (to) => {
  window.location.hash = to;
};

export function Link({ to, children, ...rest }) {
  return (
    <a href={`#${to}`} {...rest}>
      {children}
    </a>
  );
}

export function NavLink({ to, end, className = "", children, ...rest }) {
  const path = read();
  const active = end ? path === to : path === to || path.startsWith(`${to}/`);
  return (
    <a
      href={`#${to}`}
      className={`${className} ${active ? "active" : ""}`.trim()}
      aria-current={active ? "page" : undefined}
      {...rest}
    >
      {children}
    </a>
  );
}
