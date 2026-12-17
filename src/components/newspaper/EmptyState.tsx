type Props = {
  message: string
}

export function EmptyState({ message }: Props) {
  return (
    <div className="empty-state" role="status">
      <p>{message}</p>
    </div>
  )
}
