import React, { useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import SiteNav from "@/components/home/SiteNav";
import { SiteFoot } from "@/components/home/sections";
import { useTheme } from "@/components/home/theme";
import "@/components/home/home.css";

// The Agent Wrapped page is plain HTML. This gives it the site's own header, theme switch and
// sign-off, the same components the home page draws, so the two can never drift apart.

function Nav() {
  const [theme, flip] = useTheme();
  // The page body carries the theme, and must change in the same instant as the switch.
  useLayoutEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);
  return <SiteNav theme={theme} onFlip={flip} away />;
}

const nav = document.getElementById("site-nav");
const foot = document.getElementById("site-foot");
if (nav) createRoot(nav).render(<Nav />);
if (foot) createRoot(foot).render(<SiteFoot />);
