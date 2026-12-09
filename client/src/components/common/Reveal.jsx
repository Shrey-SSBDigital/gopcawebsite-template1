import React, { useEffect, useRef, useState } from 'react';

const VARIANT_CLASS = {
  up: 'gopca-reveal-up',
  down: 'gopca-reveal-down',
  left: 'gopca-reveal-left',
  right: 'gopca-reveal-right',
  scale: 'gopca-reveal-scale'
};

export const Reveal = ({
  children,
  variant = 'up',
  delay = 0,
  className = '',
  as: Component = 'div'
}) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const variantCls = VARIANT_CLASS[variant] || VARIANT_CLASS.up;

  return (
    <Component
      ref={ref}
      className={`gopca-reveal ${variantCls} ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Component>
  );
};
