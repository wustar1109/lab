import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Logo } from '../../common/SVGComponents';
import './Footer.css';

const Footer = () => (
  <footer className="ln-footer">
    <div className="ln-footer-glow" />

    <div className="ln-footer-separator" />

    <motion.div
      className="ln-footer-inner"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      <div className="ln-footer-top">
        <div className="ln-footer-brand">
          <div className="ln-footer-logo">
            <Logo />
          </div>
          <p className="ln-footer-tagline">面向 React 的动画 UI 组件库。</p>
        </div>

        <nav className="ln-footer-nav">
          <div className="ln-footer-col">
            <span className="ln-footer-col-title">产品</span>
            <Link to="/get-started/introduction" className="ln-footer-link">
              文档
            </Link>
            <Link to="/tools" className="ln-footer-link">
              工具
            </Link>
          </div>
        </nav>
      </div>

      <div className="ln-footer-bottom">
        <p className="ln-footer-copy">© {new Date().getFullYear()} Lab</p>
      </div>
    </motion.div>
  </footer>
);

export default Footer;
