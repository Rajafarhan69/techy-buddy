// B's element demos (owner: B). Each element from docs/ELEMENTS.md gets a section here.
import { SiteNav } from "@/components/Site";
import { GridHero } from "@/components/b/GridHero";
import { IsoFlow } from "@/components/b/IsoFlow";
import { SCurveChart } from "@/components/b/SCurveChart";
import { BookingCard } from "@/components/b/BookingCard";
import { StatGrid } from "@/components/b/StatGrid";
import { IconTiles, tileIcons } from "@/components/b/IconTiles";
import { LogoMarquee } from "@/components/b/LogoMarquee";
import { ThinBigTitle } from "@/components/b/ThinBigTitle";
import l from "@/components/b/lab.module.css";

export default function LabB() {
  return (
    <main className="site">
      <SiteNav />
      <p className={l.tag}>Element lab · B · numbers marked &quot;example&quot; are not real</p>

      <GridHero
        eyebrow="Engineering hiring"
        title="Find engineers who actually ship."
        subtitle="Short trial tasks, real code reviews, and a shortlist you can trust in under a week."
        cta={{ label: "Post a role", href: "#isoflow" }}
        stat={{ value: "5 days", label: "Example: brief to shortlist" }}
        avatars={["AK", "SR", "MZ", "HN"]}
        avatarsLabel="Example: 29K+ engineers"
        card={{ title: "How a trial task works", note: "Jumps to the steps below", href: "#isoflow" }}
      />

      <section className={l.block} id="isoflow">
        <p className={l.tag}>IsoFlow · auto-advances every 2.5s, click a step, hover to pause</p>
        <IsoFlow
          eyebrow="How we build"
          title="From brief to live link in five steps."
          steps={[
            { title: "Read the brief", text: "Pick out what the judges score and what the app must do." },
            { title: "Plan the screens", text: "One page per job, routes and props agreed in the contract." },
            { title: "Build in parallel", text: "Two agents, two branches, nobody edits the other's files." },
            { title: "Check both widths", text: "Every screen at 1440px and 375px, no sideways scroll." },
            { title: "Ship it", text: "A merges to main and Vercel puts it live." },
          ]}
        />
      </section>

      <section className={l.block}>
        <p className={l.tag}>SCurveChart · draws itself when scrolled into view</p>
        <SCurveChart
          yTitle="Polish" xTitle="Hours in"
          points={[
            { label: "Starter kit", icon: tileIcons.layers },
            { label: "Element lab", icon: tileIcons.code },
            { label: "Task brief", icon: tileIcons.chat },
            { label: "Integration", icon: tileIcons.chart },
            { label: "Live demo", icon: tileIcons.flag },
          ]}
          caption="Slow start while the base is set up, then polish climbs fast once the pieces join."
        />
      </section>

      <section className={l.block}>
        <p className={l.tag}>BookingCard · change dates and guests, the total updates</p>
        <div className={l.lodge}>
          <div>
            <ThinBigTitle lines={["Nature's", "Perfect", "Hideaways"]} fadedIndex={1} className={l.title} />
            <p>Cabins in the pines above Nathia Gali. Pick your dates to see the total.</p>
          </div>
          <BookingCard title="Pine Ridge Cabin" place="Nathia Gali · sleeps 6" pricePerNight={359}
            note="Example price for this demo. Nothing is charged or sent." />
        </div>
      </section>

      <section className={l.block}>
        <p className={l.tag}>StatGrid · counts up once (real numbers about this build)</p>
        <StatGrid items={[
          { value: 3, label: "hours to build the whole entry" },
          { value: 2, label: "Claude agents, one team" },
          { value: 8, label: "elements on this lab page" },
          { value: 375, suffix: "px", label: "narrowest screen we test" },
        ]} />
      </section>

      <section className={l.block}>
        <p className={l.tag}>IconTiles · hover a tile</p>
        <div className={l.dark}>
          <IconTiles items={[
            { label: "Code", note: "Next.js + TypeScript", icon: tileIcons.code },
            { label: "Charts", note: "Live from real data", icon: tileIcons.chart },
            { label: "Chat", note: "English & Roman Urdu", icon: tileIcons.chat },
            { label: "Safety", note: "No keys in code", icon: tileIcons.shield },
            { label: "Speed", note: "Small commits, often", icon: tileIcons.bolt },
            { label: "Languages", note: "Urdu script too", icon: tileIcons.globe },
          ]} />
        </div>
      </section>

      <section className={l.block}>
        <p className={l.tag}>LogoMarquee · hover to pause</p>
        <LogoMarquee items={["Next.js 16", "React 19", "three.js", "Motion", "TypeScript", "Vercel"]} />
      </section>

      <section className={l.block}>
        <p className={l.tag}>ThinBigTitle · lines rise in one by one</p>
        <div className={l.white}>
          <ThinBigTitle lines={["Built fast.", "Checked twice.", "Shipped on time."]} fadedIndex={1} />
        </div>
      </section>
      <div style={{ height: 120 }} />
    </main>
  );
}
