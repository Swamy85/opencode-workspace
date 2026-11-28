export const Button = ({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  block = false,
  children,
  className = '',
  ...props
}) => {
  const classes = [
    'btn',
    `btn--${variant}`,
    size !== 'md' ? `btn--${size}` : '',
    block ? 'btn--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const isNativeButton = Component === 'button';
  const typeProps = isNativeButton && !props.type ? { type: 'button' } : {};

  return (
    <Component
      className={classes}
      disabled={isNativeButton ? props.disabled || loading : undefined}
      {...typeProps}
      {...props}
    >
      {loading && <span className="btn-spinner" aria-hidden="true" />}
      {children}
    </Component>
  );
};
