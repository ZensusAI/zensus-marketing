import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShineBorder } from "@/components/ui/shine-border";
import { SIGN_IN_URL, START_TRIAL_REL, START_TRIAL_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { START_ACTIONS, trackCtaClick } from "@/lib/analytics/events";

interface TryItNowButtonProps {
  className?: string;
  size?: "md" | "lg";
  /** Analytics location for this placement (for example "pricing_preview"). */
  source?: string;
  /**
   * "shine" (default) keeps the animated border used across the site.
   * "solid" is the homepage redesign's primary button (handoff 00-overview):
   * 52px, 30px padding, 16px/600, a cream halo instead of the shine.
   */
  variant?: "shine" | "solid";
}

// Redesign primary button. The halo is the handoff's shadow exactly; the hover
// lift is 1px, off under reduced motion.
const SOLID =
  "group inline-flex h-[52px] items-center gap-2 whitespace-nowrap rounded-full bg-primary px-[30px] text-base font-semibold text-primary-foreground " +
  "shadow-[0_0_0_1px_#EBD9A6,0_0_18px_rgba(235,217,166,.6),0_4px_6px_-1px_rgba(0,0,0,.1)] " +
  "transition-[transform,background-color] duration-300 ease-ui hover:-translate-y-px hover:bg-[hsl(150_70%_41%)] active:translate-y-0 motion-reduce:transform-none " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

// "Continue with Google": a plain link to the app's /start entry, with no
// dialog in between, so it works before the app script loads. /start sends a
// signed-in visitor to the app and starts Google sign-in for anyone else
// (user, 20 Dec 2026). Place a ContinueWithEmailLink near it for visitors
// without Google.
export const TryItNowButton = ({
  className,
  size = "md",
  source,
  variant = "shine",
}: TryItNowButtonProps) => {
  const onClick = source
    ? () =>
        trackCtaClick(source, {
          destination: "trial",
          action: START_ACTIONS.GOOGLE,
        })
    : undefined;

  if (variant === "solid") {
    return (
      <a href={START_TRIAL_URL} rel={START_TRIAL_REL} onClick={onClick} className={cn(SOLID, className)}>
        Continue with Google
        <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
      </a>
    );
  }

  return (
    <ShineBorder
      shineColor={["hsl(42 55% 78%)", "hsl(48 85% 90%)"]}
      duration={3}
      borderRadius={9999}
      borderWidth={1}
      glow
      transparentInner
      className={cn("inline-flex shrink-0", className)}
    >
      <Button
        asChild
        onClick={onClick}
        className={cn(
          "group rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-[15px] shadow-md transition-transform active:scale-[0.98]",
          size === "lg" ? "h-12 px-8" : "h-10 px-6",
        )}
      >
        <a href={START_TRIAL_URL} rel={START_TRIAL_REL}>
          Continue with Google
          <ArrowRight
            size={16}
            className="ml-2 transition-transform group-hover:translate-x-1"
          />
        </a>
      </Button>
    </ShineBorder>
  );
};

/** Inline link on cream: deep green, underline on hover. */
const EMAIL_LINK =
  "rounded-sm font-medium text-sage-dark underline-offset-4 hover:underline " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

interface ContinueWithEmailLinkProps {
  /** Analytics location, the same one the Google button beside it uses. */
  source: string;
  /** Replaces the cream-background link style (for example on forest). */
  className?: string;
  /** Extra analytics, run after the CTA click is recorded. */
  onClick?: () => void;
  /** Extra props for the CTA click event, read on click (for example the hero arm). */
  trackProps?: () => Record<string, unknown>;
}

// The sign-up path for visitors without Google: the app's login page, which
// sends an email link. A plain text link, placed near each "Continue with
// Google" button.
export const ContinueWithEmailLink = ({ source, className, onClick, trackProps }: ContinueWithEmailLinkProps) => (
  <a
    href={SIGN_IN_URL}
    className={className ?? EMAIL_LINK}
    onClick={() => {
      trackCtaClick(source, { destination: "trial", action: START_ACTIONS.EMAIL, ...trackProps?.() });
      onClick?.();
    }}
  >
    Continue with email
  </a>
);
