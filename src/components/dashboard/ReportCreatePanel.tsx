import { FormEvent, useState } from 'react';
import { AlertCircle, Loader2, MapPin, Phone, Send, TextQuote } from 'lucide-react';

interface ReportCreatePanelProps {
  onCreateReport: (payload: { text: string; location: string; reporterContact: string }) => Promise<void>;
}

interface ReportFormState {
  text: string;
  location: string;
  reporterContact: string;
}

const INITIAL_FORM: ReportFormState = {
  text: '',
  location: '',
  reporterContact: '',
};

export const ReportCreatePanel = ({ onCreateReport }: ReportCreatePanelProps) => {
  const [form, setForm] = useState<ReportFormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const updateField = (field: keyof ReportFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = (): string | null => {
    if (!form.text.trim()) {
      return 'Isi laporan tidak boleh kosong.';
    }

    if (form.text.trim().length < 12) {
      return 'Isi laporan minimal 12 karakter agar informatif.';
    }

    if (!form.location.trim()) {
      return 'Lokasi kejadian wajib diisi.';
    }

    if (!form.reporterContact.trim()) {
      return 'Kontak pelapor wajib diisi.';
    }

    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError(null);
    setSuccess(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      await onCreateReport({
        text: form.text.trim(),
        location: form.location.trim(),
        reporterContact: form.reporterContact.trim(),
      });

      setForm(INITIAL_FORM);
      setSuccess('Laporan berhasil dikirim ke sistem.');
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Gagal mengirim laporan.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
      <div className="mb-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Buat Laporan Baru</p>
        <h3 className="text-base sm:text-lg font-bold text-slate-900">Input Kejadian Cepat</h3>
        <p className="text-xs text-slate-500 mt-1">Isi ringkas, jelas, dan sertakan lokasi agar tim respon lebih cepat.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <label className="block">
          <span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
            <TextQuote size={12} />
            Isi Laporan
          </span>
          <textarea
            value={form.text}
            onChange={(event) => updateField('text', event.target.value)}
            placeholder="Contoh: banjir setinggi dada di RT 04, ada lansia terjebak"
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="block">
            <span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
              <MapPin size={12} />
              Lokasi
            </span>
            <input
              value={form.location}
              onChange={(event) => updateField('location', event.target.value)}
              placeholder="Contoh: Cipari, Cilacap"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block">
            <span className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
              <Phone size={12} />
              Kontak Pelapor
            </span>
            <input
              value={form.reporterContact}
              onChange={(event) => updateField('reporterContact', event.target.value)}
              placeholder="08xxxxxxxxxx"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
        </div>

        {error ? (
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 border border-red-200">
            <AlertCircle size={13} />
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-200">
            <Send size={13} />
            {success}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
          {submitting ? 'Mengirim laporan...' : 'Kirim Laporan'}
        </button>
      </form>
    </div>
  );
};
