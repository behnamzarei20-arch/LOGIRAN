import './logiran-loader.css';

type LogiranLoaderProps = {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

export function LogiranLoader({
  text = 'در حال بارگذاری...',
  size = 'md',
  className = '',
}: LogiranLoaderProps) {
  return (
    <div className={`logiran-loader logiran-loader--${size} ${className}`.trim()} role="status" aria-live="polite">
      <div className="logiran-loader__scene" aria-hidden="true">
        <div className="logiran-loader__ring">
          <svg viewBox="0 0 100 100">
            <circle pathLength="1" cx="50" cy="50" r="46" />
          </svg>
        </div>
        <div className="logiran-loader__pin">
          <svg viewBox="0 0 80 110">
            <path d="M40 4C20 4 7 19 7 40c0 25 33 63 33 63s33-38 33-63C73 19 60 4 40 4Z" />
            <circle cx="40" cy="39" r="12" />
          </svg>
        </div>
      </div>
      {text && <p className="logiran-loader__caption">{text}</p>}
    </div>
  );
}
