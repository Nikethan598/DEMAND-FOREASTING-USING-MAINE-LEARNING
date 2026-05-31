import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Github, Linkedin, Mail, Phone, GraduationCap, Sparkles } from "lucide-react";
import nikethanImg from "@/assets/dev-nikethan.jpg";
import ankithaImg from "@/assets/dev-ankitha.jpg";

export const Route = createFileRoute("/developers")({
  head: () => ({ meta: [{ title: "Developers — Demand.AI" }] }),
  component: Developers,
});

const devs = [
  {
    name: "K. Sai Nikethan",
    role: "Idea & Engineering",
    bio: "Student at MREM, pursuing 4th year. Interested in finding new ideas in a new way.",
    img: nikethanImg,
    github: "https://github.com/Nikethan-2005",
    linkedin: "https://www.linkedin.com/in/nikethan-ketana-050522321",
    mail: "ketanikethan@gmail.com",
    phone: "8977000339",
    accent: "from-sky-400 to-cyan-500",
  },
  {
    name: "M. Ankitha",
    role: "Design & Experience",
    bio: "Student at MREM, pursuing 4th year. Interested in designing things to look special.",
    img: ankithaImg,
    github: "https://github.com/ankitha587",
    linkedin: "https://www.linkedin.com/in/manapadu-ankitha-31831b290",
    mail: "ankithamanapadu@gmail.com",
    accent: "from-fuchsia-400 to-violet-500",
  },
];

function Developers() {
  return (
    <div className="p-6 md:p-10 space-y-10 max-w-6xl">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
          <Sparkles className="size-3 text-primary" /> The team behind Demand.AI
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mt-3">
          Meet the <span className="text-gradient">developers</span>
        </h1>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {devs.map((d, i) => (
          <motion.div key={d.name}
            initial={{ opacity: 0, y: 30, rotateX: -8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: i * 0.15, duration: 0.6, type: "spring" }}
            whileHover={{ y: -8, scale: 1.01 }}
            style={{ perspective: 1000 }}
            className="group relative glass-card rounded-3xl p-7 overflow-hidden">
            <motion.div
              className={`absolute -top-24 -right-24 size-64 rounded-full bg-gradient-to-br ${d.accent} opacity-20 blur-3xl`}
              animate={{ scale: [1, 1.15, 1], rotate: [0, 30, 0] }}
              transition={{ duration: 8, repeat: Infinity }} />

            <div className="relative flex items-start gap-5">
              <motion.div whileHover={{ rotate: 3, scale: 1.05 }} transition={{ type: "spring" }}
                className="relative shrink-0">
                <div className={`absolute -inset-1 rounded-2xl bg-gradient-to-br ${d.accent} opacity-70 blur-md`} />
                <img src={d.img} alt={d.name}
                  className="relative size-28 rounded-2xl object-cover border-2 border-border" />
              </motion.div>
              <div className="min-w-0">
                <h2 className="text-xl font-bold">{d.name}</h2>
                <div className="text-sm text-primary mt-0.5">{d.role}</div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
                  <GraduationCap className="size-3.5" /> B.Tech · MREM · 4th Year
                </div>
              </div>
            </div>

            <p className="relative mt-5 text-sm text-muted-foreground leading-relaxed">{d.bio}</p>

            <div className="relative mt-5 space-y-2">
              {[
                { Icon: Github, label: d.github.replace("https://", ""), href: d.github },
                { Icon: Linkedin, label: "LinkedIn profile", href: d.linkedin },
                { Icon: Mail, label: d.mail, href: `mailto:${d.mail}` },
                ...(d.phone ? [{ Icon: Phone, label: d.phone, href: `tel:${d.phone}` }] : []),
              ].map((l, j) => (
                <motion.a key={j} href={l.href} target="_blank" rel="noreferrer"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.15 + 0.3 + j * 0.07 }}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background/40 px-3 py-2 text-sm hover:bg-secondary/60 transition">
                  <span className="size-8 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
                    <l.Icon className="size-4 text-primary-foreground" />
                  </span>
                  <span className="truncate text-foreground">{l.label}</span>
                </motion.a>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
