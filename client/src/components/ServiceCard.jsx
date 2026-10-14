import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ServiceSheet from "./ServiceSheet";
import Tilt from "./motion/Tilt";
import { Art } from "./Art";
import { useCart } from "../context/CartContext";

const cardVariants = {
  hidden: { opacity: 0, y: 54, rotateX: -22, scale: 0.93 },
  show: {
    opacity: 1, y: 0, rotateX: 0, scale: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function ServiceCard({ service }) {
  const { name, price, mrp, rating, count, image, instant, off } = service;
  const { addItem, setQty, qtyOf } = useCart();
  const qty = qtyOf(service._id);
  const [open, setOpen] = useState(false);

  return (
    <motion.div className="card-shell" variants={cardVariants}>
      <Tilt className="card" max={8} lift={10}>
        <div
          className="card-img-wrap card-open"
          role="button"
          tabIndex={0}
          aria-label={`${name}: details and professionals near you`}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen(true))}
        >
          <motion.div
            className="card-img"
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Art pic={image} alt={name} />
          </motion.div>
          {off && <span className="card-off">{off}</span>}
        </div>

        <h3 className="card-title card-open" onClick={() => setOpen(true)}>{name}</h3>
        <button type="button" className="card-pros" onClick={() => setOpen(true)}>👷 See professionals near you</button>

        <div className="card-meta">
          <span className="card-rating">★ {rating}</span>
          {count && <span className="card-count">({count})</span>}
          {instant && (
            <>
              <span className="card-dot">·</span>
              <span className="card-instant">⚡ Instant</span>
            </>
          )}
        </div>

        <div className="card-price-row">
          <span className="card-price">
            ₹{price.toLocaleString("en-IN")}
            {mrp && <s>₹{mrp.toLocaleString("en-IN")}</s>}
          </span>

          <AnimatePresence mode="wait" initial={false}>
            {qty === 0 ? (
              <motion.button
                key="add"
                className="add-btn"
                onClick={() => addItem(service)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                Add
              </motion.button>
            ) : (
              <motion.div
                key="stepper"
                className="stepper"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => setQty(service._id, qty - 1)}>
                  −
                </motion.button>
                <span>{qty}</span>
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => setQty(service._id, qty + 1)}>
                  +
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Tilt>
      <ServiceSheet service={open ? service : null} onClose={() => setOpen(false)} />
    </motion.div>
  );
}
