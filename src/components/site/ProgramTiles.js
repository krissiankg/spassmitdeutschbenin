"use client";
import { motion } from "framer-motion";
import { Layers, Zap, Award, Plane, MonitorPlay } from "lucide-react";

const ICONS = [Layers, Zap, Award, Plane, MonitorPlay];
const TONES = [
  "from-[#003366] to-[#00509e]",
  "from-[#D4AF37] to-[#b8932a]",
  "from-[#DD0000] to-[#a30000]",
  "from-[#00509e] to-[#0077cc]",
  "from-[#1f2937] to-[#003366]",
];

export default function ProgramTiles({ programs }) {
  return (
    <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {programs.map((p, i) => {
        const Icon = ICONS[i % ICONS.length];
        return (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
            whileHover={{ y: -8 }}
            className="group relative overflow-hidden rounded-3xl bg-white p-7 text-center border border-gray-100 shadow-md hover:shadow-2xl transition-shadow"
          >
            <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${TONES[i % TONES.length]}`} />
            <div className={`absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${TONES[i % TONES.length]} opacity-[0.07] group-hover:scale-150 transition-transform duration-500`} />
            <motion.div
              whileHover={{ rotate: [0, -8, 8, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
              className={`relative mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br ${TONES[i % TONES.length]} text-white flex items-center justify-center shadow-lg`}
            >
              <Icon size={30} strokeWidth={2} />
            </motion.div>
            <h3 className="relative mt-6 text-lg font-extrabold text-[#003366]">{p.title}</h3>
            <p className="relative mt-2 text-sm text-gray-600 leading-relaxed">{p.text}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
