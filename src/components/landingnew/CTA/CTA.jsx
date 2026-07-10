import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiArrowRight } from 'react-icons/fi';
import './CTA.css';

const CTA = () => {
  return (
    <section className="ln-cta-section">
      <div className="ln-cta-glow" />

      <motion.div
        className="ln-cta-inner"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
      >
        <div className="ln-cta-card-wrapper">
          <div className="ln-cta-card-border" />
          <div className="ln-cta-card">
            <h2 className="ln-cta-headline">别再从零开始搭建。</h2>

            <p className="ln-cta-sub">
              精美的动画 React 组件，可直接放入任何项目。开源，始终免费。
            </p>

            <div className="ln-cta-buttons">
              <Link to="/get-started/index" className="ln-cta-btn ln-cta-btn--primary">
                浏览组件 <FiArrowRight size={15} />
              </Link>
              <Link to="/tools" className="ln-cta-btn ln-cta-btn--secondary">
                打开工具
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default CTA;
