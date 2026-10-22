const words = ["Traditional food", "Yoga & stillness", "Village paths", "Coastal days", "Local hospitality", "Slow mornings"];

function Leaf() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4C10 4 4 9 4 17c0 1 .1 2 .3 3C6 13 11 9 17 8c-5 3-9 7-11 12h2c2-6 7-10 12-11V4Z"/></svg>;
}

/** Decorative ribbon; every phrase is already presented elsewhere on the page. */
export function Marquee() {
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{[0, 1].map((group) => <div className="marquee-group" key={group}>{words.map((word) => <span key={word}>{word}<Leaf /></span>)}</div>)}</div></div>;
}
