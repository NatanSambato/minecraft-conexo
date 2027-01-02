interface EditorButtonProps {
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
  className?: string;
}

export function EditorButton({
  icon,
  title,
  onClick,
  className = "",
}: EditorButtonProps) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`p-1 rounded text-white hover:opacity-80 cursor-pointer ${className}`}
    >
      {icon}
    </button>
  );
}
