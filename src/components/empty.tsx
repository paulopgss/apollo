interface EmptyProps {
  title: string;
  message: string;
}

export function Empty({ title, message }: EmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <img
        src="/empty.png"
        alt="Nenhum dado encontrado"
        className="w-48 h-48 mb-6 opacity-75"
      />
      <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground text-center max-w-md">
        {message}
      </p>
    </div>
  );
}
