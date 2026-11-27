import { Github, Linkedin, Facebook, Music2, type LucideIcon } from "lucide-react";

type Social = {
  name: string;
  subtitle: string;
  url: string;
  color: string;
  Icon: LucideIcon;
};

const socials: Social[] = [
  {
    name: "GitHub",
    subtitle: "@Uohaana",
    url: "https://github.com/Uohaana",
    color: "#181717",
    Icon: Github,
  },
  {
    name: "TikTok",
    subtitle: "@uohana_nashat",
    url: "https://www.tiktok.com/@uohana_nashat",
    color: "#010101",
    Icon: Music2,
  },
  {
    name: "Facebook",
    subtitle: "Follow me",
    url: "https://www.facebook.com/share/195bhWwNV4/",
    color: "#1877F2",
    Icon: Facebook,
  },
  {
    name: "LinkedIn",
    subtitle: "Uohana Nashaat",
    url: "https://www.linkedin.com/in/uohana-nashaat-508357425/",
    color: "#0A66C2",
    Icon: Linkedin,
  },
];

function SocialButton({ name, subtitle, url, color, Icon }: Social) {
  return (
    <li className="group relative">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${name} — ${subtitle}`}
        style={{ ["--brand" as string]: color }}
        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-card text-foreground shadow-md ring-1 ring-border/60 transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-105 hover:bg-[var(--brand)] hover:text-white hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none motion-reduce:transition-none sm:h-14 sm:w-14"
      >
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2} />
      </a>
      <div
        role="tooltip"
        className="pointer-events-none absolute left-1/2 bottom-full z-10 mb-3 w-max -translate-x-1/2 translate-y-1 rounded-xl bg-popover px-3 py-2 text-center opacity-0 shadow-lg ring-1 ring-border transition-all duration-300 ease-out group-hover:-translate-y-0 group-hover:opacity-100 group-focus-within:-translate-y-0 group-focus-within:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
      >
        <div className="font-heading text-sm tracking-wide text-popover-foreground">
          {name}
        </div>
        <div className="text-xs text-muted-foreground">{subtitle}</div>
        <div
          aria-hidden
          className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 bg-popover ring-1 ring-border"
        />
      </div>
    </li>
  );
}

export function SocialLinks() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
      {socials.map((s) => (
        <SocialButton key={s.name} {...s} />
      ))}
    </ul>
  );
}
