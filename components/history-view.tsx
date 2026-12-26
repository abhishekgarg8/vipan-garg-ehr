"use client"

import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { ClinicalOverview } from "./clinical-overview"

const views = [
  ["overview", "Summary"],
  ["markers", "Labs"],
  ["treatment", "Treatment"],
  ["timeline", "Timeline"],
  ["charts", "Charts"],
  ["concerns", "Findings"],
  ["profile", "Profile"],
]

function currentView() {
  const hash = window.location.hash.slice(1)
  return views.find(([id]) => id === hash)?.[0] ?? "overview"
}

// Preserve previous section URLs and native back/forward navigation. Only mount
// the requested detail view so hidden charts never measure a zero-width container.
export function HistoryView({ children }: { children: ReactNode }) {
  const [active, setActive] = useState("overview")
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    setActive(currentView())
    const navigate = () => {
      setActive(currentView())
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", navigate)
    return () => window.removeEventListener("hashchange", navigate)
  }, [])

  const otherViews = views.slice(3)
  const otherActive = otherViews.some(([id]) => id === active)

  return (
    <>
      <nav aria-label="Medical history" className="history-nav">
        <div className="history-width">
          {views.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={id === active ? "page" : undefined}>{label}</a>
          ))}
          <label className="history-more" data-active={otherActive}>
            <select
              aria-label="More medical history sections"
              value={otherActive ? active : ""}
              onChange={event => { window.location.hash = event.target.value }}
            >
              <option value="" disabled>More</option>
              {otherViews.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>
        </div>
      </nav>
      <main className="history-width" ref={main} tabIndex={-1} aria-label={views.find(([id]) => id === active)?.[1]}>
        <section id="overview" data-active={active === "overview"} aria-label="Clinical summary">
          <ClinicalOverview />
        </section>
        {Children.toArray(children).find(child => isValidElement<{ id: string }>(child) && child.props.id === active)}
      </main>
    </>
  )
}
