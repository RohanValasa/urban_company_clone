import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Art } from "./Art";
import TopPros from "./TopPros";
import { useCart } from "../context/CartContext";

const backdrop = { hidden: { opacity: 0 }, show: { opacity: 1 } };
const panel = {
  hidden: { opacity: 0, y: 50, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 200, damping: 24 } },
  out: { opacity: 0, y: 30, scale: 0.97, transition: { duration: 0.2, ease: "easeIn" } },
};

/** A home-page service, opened: what it is, the best professionals near you for it, and Add. */
export default function ServiceSheet({ service, onClose }) {
  const { addItem, setQty, qtyOf } = useCart();
  const qty = service ? qtyOf(service._id) : 0;

  useEffect(() => {
    if (!service) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [service, onClose]);

  return createPortal(
    <AnimatePresence>
      {service && (
        <motion.div className="sheet-backdrop" variants={backdrop} initial="hidden" animate="show" exit="hidden" onClick={onClose}>
          <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">✕</button>
          <motion.div
            className="sheet svc-sheet"
            variants={panel}
            initial="hidden"
            animate="show"
            exit="out"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={service.name}
          >
            <div className="svc-sheet-head">
              <div className="svc-sheet-art"><Art pic={service.image} alt="" /></div>
              <div className="svc-sheet-copy">
                <h2>{service.name}</h2>
                <p className="svc-sheet-meta">
                  ★ {service.rating}
                  {service.count && <span> ({service.count} reviews)</span>}
                  {service.duration && <span> · {service.duration}</span>}
                </p>
                <p className="svc-sheet-price">
                  ₹{service.price.toLocaleString("en-IN")}
                  {service.mrp && <s>₹{service.mrp.toLocaleString("en-IN")}</s>}
                </p>
              </div>
              {qty === 0 ? (
                <button type="button" className="add-btn" onClick={() => addItem(service)}>Add</button>
              ) : (
                <div className="stepper">
                  <button type="button" onClick={() => setQty(service._id, qty - 1)} aria-label="One less">−</button>
                  <span>{qty}</span>
                  <button type="button" onClick={() => setQty(service._id, qty + 1)} aria-label="One more">+</button>
                </div>
              )}
            </div>
            <TopPros category={service.category} title={`Best professionals for ${service.name.toLowerCase()}`} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
