import Modal from './Modal';

export default function ConfirmDialog({ title, message, onConfirm, onCancel, busy }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={(
        <>
          <button className="btn btn-secondary" onClick={onCancel} type="button">Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : 'Delete'}
          </button>
        </>
      )}
    >
      <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 13.5 }}>{message}</p>
    </Modal>
  );
}
