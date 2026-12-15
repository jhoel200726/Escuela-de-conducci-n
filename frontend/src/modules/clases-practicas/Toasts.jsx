import { AnimatePresence, motion } from 'motion/react'

/** Toasts del DESIGN-4: franja #101010 con hairline blanca, pegada al borde derecho, encima de la cinta. */
export default function Toasts({ toasts }) {
  return (
    <div className="pointer-events-none fixed bottom-28 right-0 z-[60] flex flex-col items-end gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }}
            className="border border-r-0 border-white bg-shale px-5 py-3 text-xs uppercase tracking-wide">
            ✳︎ {t.texto}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
