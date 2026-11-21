import { memo } from "react";
import { Switch, Route, useLocation } from "wouter";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import { BackgroundPattern } from "./components/BackgroundPattern";
import ScrollProgress from "./components/motion/ScrollProgress";
import Home from "./pages/Home";
import Archive from "./studio/pages/Archive";
import CaseStudy from "./studio/pages/CaseStudy";
import NotFound from "./studio/pages/NotFound";
import { PATH_ALIASES, SECTIONS } from "./studio/data";

/** Every home section has its own path; they all show the same Home. */
const HOME_PATHS = new Set<string>([...SECTIONS.map((s) => s.path), ...Object.keys(PATH_ALIASES)]);

/**
 * Home is memoised and always rendered from the same element, so the URL
 * following the scroll (/about, /skills, …) never remounts or re-renders it.
 */
const StableHome = memo(Home);

function Pages() {
  const [path] = useLocation();
  return HOME_PATHS.has(path) ? <StableHome /> : <NotFound />;
}

export default function App() {
  return (
    <>
      <ScrollProgress />
      <BackgroundPattern />
      <Switch>
        <Route path="/all-projects" component={Archive} />
        <Route path="/projects/:id" component={CaseStudy} />
        <Route component={Pages} />
      </Switch>
      <SpeedInsights />
      <Analytics />
    </>
  );
}
