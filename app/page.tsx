// Placeholder home: replaced once the hackathon task arrives (owner: A).
import { SiteNav, SiteFooter } from "@/components/Site";
import { MascotStage } from "@/components/MascotStage";

export default function Home() {
  return (
    <main className="site">
      <SiteNav />
      <section className="h-hero">
        <MascotStage lines={[
          { mood: "happy", text: "Salaam! Techy Buddy here." },
          { mood: "thinking", text: "Waiting for the task…" },
          { mood: "love", text: "Ready when you are." },
        ]} />
        <h1>Build <span className="h-mark">fast.</span></h1>
        <p className="h-lead">Starter kit for the Techy Buddy hackathon entry. This page gets replaced at 11:00.</p>
        <div className="h-ctas" id="start"><a className="pill-f" href="#features">Get started →</a><a className="pill-w" href="#how">How it works</a></div>
      </section>
      <SiteFooter />
    </main>
  );
}
