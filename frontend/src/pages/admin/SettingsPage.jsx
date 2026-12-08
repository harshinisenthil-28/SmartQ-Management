import { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import FormInput from '../../components/forms/FormInput';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useHospital } from '../../context/HospitalContext';

export default function SettingsPage() {
  const { settings, updateSettings, resetDemoData } = useHospital();
  const settingsKey = `${settings.hospitalName}-${settings.defaultConsultationMinutes}-${settings.enableQueueAlerts}`;

  return (
    <SettingsPageInner
      key={settingsKey}
      settings={settings}
      updateSettings={updateSettings}
      resetDemoData={resetDemoData}
    />
  );
}

function SettingsPageInner({ settings, updateSettings, resetDemoData }) {
  const [form, setForm] = useState(settings);
  const [resetOpen, setResetOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Hospital Settings</h2>
          <p className="page-description">
            Configure hospital metadata, queue defaults, notification preferences, or reset demo data.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card flex flex-col gap-4">
          <h3 className="card-title">Hospital Information</h3>
          <FormInput
            label="Hospital Name"
            name="hospitalName"
            value={form.hospitalName}
            onChange={handleChange}
            required
          />
          <FormInput
            label="Hospital Code"
            name="hospitalCode"
            value={form.hospitalCode}
            onChange={handleChange}
          />
          <FormInput
            label="Address"
            name="address"
            value={form.address}
            onChange={handleChange}
          />
          <FormInput
            label="Contact Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />
          <FormInput
            label="Support Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="card flex flex-col gap-4">
            <h3 className="card-title">Queue & Notification Preferences</h3>
            <div className="form-grid">
              <FormInput
                label="Default Consultation (Minutes)"
                name="defaultConsultationMinutes"
                type="number"
                min="5"
                max="60"
                value={form.defaultConsultationMinutes}
                onChange={handleChange}
              />
              <FormInput
                label="Max Tokens / Doctor / Session"
                name="maxTokensPerDoctor"
                type="number"
                min="10"
                max="200"
                value={form.maxTokensPerDoctor}
                onChange={handleChange}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-navy" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="enableQueueAlerts"
                checked={form.enableQueueAlerts}
                onChange={handleChange}
              />
              <span>Enable real-time queue position & approaching-turn alerts</span>
            </label>

            <label className="flex items-center gap-2 text-sm text-navy" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="enableAppointmentReminders"
                checked={form.enableAppointmentReminders}
                onChange={handleChange}
              />
              <span>Send appointment confirmation & cancellation notifications</span>
            </label>

            <label className="flex items-center gap-2 text-sm text-navy" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="allowWalkInTokens"
                checked={form.allowWalkInTokens}
                onChange={handleChange}
              />
              <span>Allow walk-in token issuance at reception counters</span>
            </label>

            <button type="submit" className="btn btn-primary mt-2">
              <Save size={16} /> Save Settings
            </button>
          </div>

          <div className="card-beige flex items-center justify-between flex-wrap gap-3">
            <div>
              <h4 style={{ fontSize: '1rem' }}>Demo Data Management</h4>
              <p className="text-xs text-slate mt-1">
                Restore all patients, doctors, queues, appointments, and notifications to initial sample state.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw size={14} /> Reset Demo Data
            </button>
          </div>
        </div>
      </form>

      <ConfirmationDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
        }}
        title="Reset All Demo Data?"
        message="This will clear any tokens, appointments, and edits stored in localStorage and restore the original Indian hospital sample dataset."
        confirmText="Reset Demo Data"
      />
    </div>
  );
}
