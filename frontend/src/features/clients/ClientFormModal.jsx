import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function ClientFormModal({
  isOpen,
  onClose,
  title,
  submitLabel,
  client,
  onChange,
  onSubmit,
  loading = false,
}) {
  const isSubmitDisabled = !client.name || !client.companyName || !client.gstNumber || !client.address;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <div className="space-y-4">
        <Input
          label="Full Name"
          value={client.name}
          onChange={e => onChange({ ...client, name: e.target.value })}
          placeholder="Client name"
          required
        />
        <Input
          label="Company Name"
          value={client.companyName}
          onChange={e => onChange({ ...client, companyName: e.target.value })}
          placeholder="Company name"
          required
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Email"
            type="email"
            value={client.email}
            onChange={e => onChange({ ...client, email: e.target.value })}
            placeholder="email@example.com"
          />
          <Input
            label="Phone"
            value={client.phone}
            onChange={e => onChange({ ...client, phone: e.target.value })}
            placeholder="+91 98765 43210"
          />
        </div>
        <Input
          label="GST Number"
          value={client.gstNumber}
          onChange={e => onChange({ ...client, gstNumber: e.target.value.toUpperCase() })}
          placeholder="22AAAAA0000A1Z5"
          required
        />
        <Input
          label="Address"
          value={client.address}
          onChange={e => onChange({ ...client, address: e.target.value })}
          placeholder="Full address"
          required
        />
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={onSubmit} loading={loading} disabled={isSubmitDisabled}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
