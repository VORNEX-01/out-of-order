import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

type Variant = "crumple" | "left" | "right" | "unfold";
const copy = {
  crumple: { index: "EXTRA EDITION / FIELD NOTE 001", kicker: "THE FIRST ACCOUNT IS NEVER THE WHOLE STORY", title: "A FAILURE DOESN'T ARRIVE AS A STORY.", body: "It arrives as fragments: a timestamp out of place, a retry without its original key, a record that disagrees with the next. The investigation begins when those fragments are laid side by side.", mark: "UNFOLDED / 01", number: "01" },
  left: { index: "THE RECORD / MARGIN NOTE 002", kicker: "PRESERVE THE ORIGINAL", title: "EVERY CLUE HAS AN ORIGIN.", body: "A useful investigation does not erase the raw record. It keeps the source, the timestamp and the context attached while relationships are examined.", mark: "SOURCE KEPT", number: "02" },
  right: { index: "ANALYST'S DESK / NOTE 003", kicker: "A THEORY IS NOT A CONCLUSION", title: "THE EVIDENCE MUST BE ALLOWED TO DISAGREE.", body: "A strong hypothesis is one that can be challenged. Supporting and contradicting signals stay visible, and the final interpretation remains open to human review.", mark: "PRELIMINARY", number: "03" },
  unfold: { index: "THE INCIDENT GAZETTE / CENTER SPREAD", kicker: "READ THE WHOLE SEQUENCE", title: "ONE EVENT. THEN ANOTHER. THEN THE CONNECTION.", body: "The order matters. Reconstruct the sequence before deciding what caused the failure. A link can point toward an explanation; it cannot deliver the verdict.", mark: "SEQUENCE / 04", number: "04" },
};

export function ScrollArtifact({ variant }: { variant: Variant }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 96%", "center 46%"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 105, damping: 24, mass: 0.45 });
  const item = copy[variant];
  const y = useTransform(smooth, [0, 1], variant === "crumple" ? [190, 0] : [100, 0]);
  const x = useTransform(smooth, [0, 1], variant === "left" ? [-210, 0] : variant === "right" ? [210, 0] : [0, 0]);
  const scale = useTransform(smooth, [0, 1], variant === "crumple" ? [0.48, 1] : [0.94, 1]);
  const rotate = useTransform(smooth, [0, 1], variant === "crumple" ? [11, 0] : variant === "left" ? [-7, 0] : variant === "right" ? [7, 0] : [0, 0]);
  const rotateX = useTransform(smooth, [0, 1], variant === "crumple" ? [24, 0] : [0, 0]);
  const opacity = useTransform(smooth, [0, 0.72], [0.12, 1]);
  const blur = useTransform(smooth, [0, 0.8], ["blur(9px)", "blur(0px)"]);
  const unfoldClip = useTransform(smooth, [0, 1], ["inset(0 48% 0 48%)", "inset(0 0% 0 0%)"]);
  const crumpleClip = useTransform(smooth, [0, 1], ["polygon(9% 12%, 28% 3%, 46% 13%, 70% 1%, 93% 15%, 98% 38%, 88% 57%, 99% 83%, 73% 96%, 48% 88%, 25% 99%, 4% 78%, 13% 54%, 1% 31%)", "inset(0 0 0 0)"]);
  const corner = useTransform(smooth, [0, 1], ["28px", "1px"]);
  return (
    <section ref={ref} className={`scroll-artifact artifact-${variant}`} aria-label={item.kicker}>
      <div className="artifact-index"><span>{item.index}</span><span>OUT OF ORDER / PRESS ARCHIVE</span></div>
      <motion.article className="artifact-sheet" style={reduceMotion ? {} : { y, x, scale, rotate, rotateX, opacity, filter: blur, clipPath: variant === "unfold" ? unfoldClip : variant === "crumple" ? crumpleClip : undefined, borderRadius: variant === "crumple" ? corner : undefined, transformOrigin: variant === "crumple" ? "50% 78%" : "50% 50%" }}>
        <div className="artifact-sheet-top"><span>OUT OF ORDER</span><span>INDEPENDENT INCIDENT JOURNAL</span><span>VOL. 01</span></div>
        <div className="artifact-content">
          <div className="artifact-copy"><span className="artifact-kicker"><i />{item.kicker}</span><h2>{item.title}</h2><p>{item.body}</p></div>
          <div className="artifact-aside"><span className="artifact-number">{item.number}</span><div className="artifact-mini-grid" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</div><b>{item.mark}</b><small>FACTS FIRST. EXPLANATIONS SECOND.</small></div>
        </div>
        <div className="artifact-sheet-bottom"><span>FIELD NOTES / EVIDENCE BEFORE ASSUMPTION</span><span>PAGE {item.number}</span></div>
        {variant === "crumple" && <svg className="paper-creases" viewBox="0 0 900 440" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40L330 210 180 440M900 20L540 180 720 440M250 0L460 210 410 440M0 280L450 210 900 330M120 0L450 210 780 0" /><path className="crease-light" d="M0 40L330 210 180 440M900 20L540 180 720 440M250 0L460 210 410 440" /></svg>}
      </motion.article>
      <div className="artifact-caption"><span>FIG. {item.number}</span><span>{item.mark}</span></div>
    </section>
  );
}
